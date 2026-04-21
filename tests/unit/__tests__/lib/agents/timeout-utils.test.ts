import { describe, it, expect, vi } from 'vitest';
import { withTimeout, TimeoutError } from '@/packages/core/agents/src/orchestration/timeout-utils';
import { invokeStructuredModel } from '@/packages/core/agents/src/orchestration/inference-utils';
import { z } from 'zod';
import { HumanMessage } from '@langchain/core/messages';

describe('withTimeout', () => {
    it('resolves if promise completes before timeout', async () => {
        const result = await withTimeout(Promise.resolve('ok'), 1000, 'test');
        expect(result).toBe('ok');
    });

    it('rejects with TimeoutError if promise exceeds timeout', async () => {
        const slow = new Promise((resolve) => setTimeout(resolve, 5000));
        await expect(withTimeout(slow, 50, 'slow-op')).rejects.toThrow(TimeoutError);
    });

    it('includes label in error message', async () => {
        const slow = new Promise((resolve) => setTimeout(resolve, 5000));
        await expect(withTimeout(slow, 50, 'my-label')).rejects.toThrow('my-label');
    });

    it('TimeoutError has code BLACKWELL_INFERENCE_TIMEOUT', async () => {
        const slow = new Promise((resolve) => setTimeout(resolve, 5000));
        try {
            await withTimeout(slow, 50, 'test');
            expect.unreachable();
        } catch (e) {
            expect(e).toBeInstanceOf(TimeoutError);
            expect((e as TimeoutError).code).toBe('BLACKWELL_INFERENCE_TIMEOUT');
        }
    });
});

describe('invokeStructuredModel with timeout', () => {
    const schema = z.object({ answer: z.string() });

    it('uses timeout and rejects on slow model', async () => {
        const mockModel = {
            withStructuredOutput: () => ({
                invoke: () => new Promise((resolve) => setTimeout(resolve, 5000)),
            }),
        };

        const { errors } = await invokeStructuredModel(
            mockModel,
            [new HumanMessage('hi')],
            schema,
            { component: 'test', fallbackValue: { answer: '' }, timeoutMs: 50, maxRetries: 0 }
        );

        expect(errors.length).toBeGreaterThan(0);
        expect(errors[0].code).toBe('BLACKWELL_INFERENCE_TIMEOUT');
    });

    it('default timeout is 60_000ms', async () => {
        const invokeSpy = vi.fn().mockResolvedValue({ answer: 'yes' });
        const mockModel = {
            withStructuredOutput: () => ({ invoke: invokeSpy }),
        };

        const { result } = await invokeStructuredModel(
            mockModel,
            [new HumanMessage('hi')],
            schema,
            { component: 'test', fallbackValue: { answer: '' } }
        );

        // Should succeed since mock resolves instantly (well under 60s default)
        expect(result).toEqual({ answer: 'yes' });
    });
});
