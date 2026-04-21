import { describe, it, expect, vi } from 'vitest';
import {
    runMiddlewareStage,
    createRunContext,
    AgentMiddleware,
    AgentRunContext,
    MiddlewareError,
} from '@/packages/core/agents/src/agent-middleware';

function makeContext(): AgentRunContext {
    return createRunContext('test-agent', 'TestAgent', 'hello');
}

describe('runMiddlewareStage error handling', () => {
    it('successful middleware runs still work (no regression)', async () => {
        const mw: AgentMiddleware = {
            name: 'Good',
            beforeRun: vi.fn(async () => {}),
        };
        const ctx = makeContext();
        await runMiddlewareStage('beforeRun', [mw], ctx);
        expect(mw.beforeRun).toHaveBeenCalledWith(ctx);
    });

    it('single middleware throwing does not prevent others from running', async () => {
        const first: AgentMiddleware = {
            name: 'Thrower',
            beforeRun: async () => { throw new Error('boom'); },
        };
        const second: AgentMiddleware = {
            name: 'Survivor',
            beforeRun: vi.fn(async () => {}),
        };
        const ctx = makeContext();
        await runMiddlewareStage('beforeRun', [first, second], ctx);
        expect(second.beforeRun).toHaveBeenCalledWith(ctx);
    });

    it('error is captured in context.traces with status failed', async () => {
        const mw: AgentMiddleware = {
            name: 'BadMiddleware',
            afterClassify: async () => { throw new Error('classify broke'); },
        };
        const ctx = makeContext();
        await runMiddlewareStage('afterClassify', [mw], ctx);
        const failedTrace = ctx.traces.find(
            t => t.status === 'failed' && t.message.includes('BadMiddleware')
        );
        expect(failedTrace).toBeDefined();
        expect(failedTrace!.message).toContain('classify broke');
    });

    it('error is captured in context.errors array', async () => {
        const mw: AgentMiddleware = {
            name: 'ErrorMW',
            beforeRun: async () => { throw new Error('oops'); },
        };
        const ctx = makeContext();
        await runMiddlewareStage('beforeRun', [mw], ctx);
        expect(ctx.errors).toHaveLength(1);
        expect(ctx.errors[0]).toMatchObject({
            middleware: 'ErrorMW',
            stage: 'beforeRun',
            error: 'oops',
        });
        expect(ctx.errors[0].timestamp).toBeTypeOf('number');
    });

    it('multiple middlewares throwing — all errors captured', async () => {
        const mws: AgentMiddleware[] = [
            { name: 'A', beforeRun: async () => { throw new Error('err-a'); } },
            { name: 'B', beforeRun: async () => { throw new Error('err-b'); } },
            { name: 'C', beforeRun: vi.fn(async () => {}) },
        ];
        const ctx = makeContext();
        await runMiddlewareStage('beforeRun', mws, ctx);
        expect(ctx.errors).toHaveLength(2);
        expect(ctx.errors[0].middleware).toBe('A');
        expect(ctx.errors[1].middleware).toBe('B');
        expect(mws[2].beforeRun).toHaveBeenCalled();
    });

    it('the function never throws even with all middlewares failing', async () => {
        const mws: AgentMiddleware[] = [
            { name: 'X', afterRun: async () => { throw new Error('x'); } },
            { name: 'Y', afterRun: async () => { throw new Error('y'); } },
        ];
        const ctx = makeContext();
        await expect(runMiddlewareStage('afterRun', mws, ctx)).resolves.toBeUndefined();
        expect(ctx.errors).toHaveLength(2);
    });

    it('createRunContext initializes errors as empty array', () => {
        const ctx = makeContext();
        expect(ctx.errors).toEqual([]);
    });

    it('MiddlewareError type is exported and structurally correct', () => {
        const err: MiddlewareError = {
            middleware: 'test',
            stage: 'beforeRun',
            error: 'msg',
            timestamp: Date.now(),
        };
        expect(err).toBeDefined();
    });
});
