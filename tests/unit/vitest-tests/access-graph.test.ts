import { describe, it, expect, vi } from 'vitest';
import { AccessGraphState, runAccessGraph } from "@/packages/core/agents/src/orchestration/access-graph";
import { HumanMessage, AIMessage } from '@langchain/core/messages';

// Mock getLangChainModel
vi.mock('../lib/agents/voltagent-config', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            invoke: vi.fn().mockImplementation(async (messages: any[]) => {
                const prompt = messages[messages.length - 1].content.toLowerCase();
                if (prompt.includes('provision')) return new AIMessage({ content: 'provision' });
                if (prompt.includes('review')) return new AIMessage({ content: 'review' });
                return new AIMessage({ content: 'Access granted/reviewed.' });
            })
        }),
        logger: {
            info: vi.fn(),
            warn: vi.fn(),
            error: vi.fn(),
            debug: vi.fn(),
        }
    };
});

// Mock sub-agents
vi.mock('../lib/agents/access/sub-agents', () => ({
    gatekeeperAgent: { generateText: vi.fn().mockResolvedValue({ state: { valid: true } }) },
    provisionerAgent: { generateText: vi.fn().mockResolvedValue({ state: { provisioned: true } }) },
    reviewerAgent: { generateText: vi.fn().mockResolvedValue({ state: { reviewed: true } }) }
}));

vi.mock('../lib/agents/semantic/audit-service', () => ({
    auditService: { logAction: vi.fn().mockResolvedValue({}) }
}));

describe('AccessGraph (Hardened v3)', () => {
    it('should initialize with HelixBaseState properties', async () => {
        expect(AccessGraphState).toBeDefined();
    });

    it('should process an access request through intent, dispatch, and synthesis', async () => {
        const result = await runAccessGraph("Review access for user NAN", "test-thread-access");
        
        expect(result.messages.length).toBeGreaterThan(0);
        expect(result.intent).toBe('review');
        expect(result.results.reviewer).toBeDefined();
    }, 30000);
});
