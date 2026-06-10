import { describe, it, expect, vi } from 'vitest';
import { AccessGraphState, runAccessGraph } from "@/packages/core/agents/src/orchestration/access-graph";
import { AIMessage } from '@langchain/core/messages';

// Mock getLangChainModel
vi.mock('@/packages/core/agents/src/voltagent-config', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            withStructuredOutput: vi.fn().mockImplementation((schema: any) => ({
                invoke: vi.fn().mockImplementation(async () => {
                    // Router schema has `intent`, fulfill schema has `granted/reason/scope`.
                    // Inspect schema shape to return the right payload.
                    const shape = schema?._def?.shape?.() ?? {};
                    if ('intent' in shape) return { intent: 'identity' };
                    return { granted: true, reason: 'Reviewer approved access', scope: ['oncology-dataset'] };
                })
            }))
        }),
        logger: {
            info: vi.fn(),
            warn: vi.fn(),
            error: vi.fn(),
            debug: vi.fn(),
        }
    };
});

vi.mock('@/packages/core/agents/src/semantic/audit-service', () => ({
    auditService: { logAction: vi.fn().mockResolvedValue({}) }
}));

describe('AccessGraph (Hardened v3)', () => {
    it('should initialize with HelixBaseState properties', async () => {
        expect(AccessGraphState).toBeDefined();
    });

    it('should process an access request through router and fulfill nodes', async () => {
        const result = await runAccessGraph("Review access for user NAN", "test-thread-access");

        expect(result.messages.length).toBeGreaterThan(0);
        expect(result.intent).toBe('identity');
        expect(result.results.granted).toBe(true);
        expect(result.results.reason).toBeDefined();
        expect(Array.isArray(result.results.scope)).toBe(true);
    }, 30000);
});
