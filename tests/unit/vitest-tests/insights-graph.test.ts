import { describe, it, expect, vi } from 'vitest';
import { InsightsGraphState, runInsightsGraph } from "@/packages/core/agents/src/orchestration/insights-graph";
import { HumanMessage, AIMessage } from '@langchain/core/messages';

// Mock getLangChainModel
vi.mock('../lib/agents/voltagent-config', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            invoke: vi.fn().mockImplementation(async () => new AIMessage({ content: 'Strategic Insights: The market trend is moving towards decentralized trials.' })),
            withStructuredOutput: vi.fn().mockReturnValue({
                invoke: vi.fn().mockImplementation(async (messages: any[]) => {
                    return { intent: 'concierge' };
                })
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

vi.mock('../lib/agents/semantic/audit-service', () => ({
    auditService: { logAction: vi.fn().mockResolvedValue({}) }
}));

describe('InsightsGraph (Hardened v3)', () => {
    it('should initialize with InsightsGraphState properties', async () => {
        expect(InsightsGraphState).toBeDefined();
    });

    it('should process an insights request and return results', async () => {
        const result = await runInsightsGraph("What are the key trends in digital health?", "test-thread-insights");
        
        expect(result.messages.length).toBeGreaterThan(0);
        expect(result.intent).toBe('concierge');
        expect(result.finalResponse).toBeDefined();
    }, 30000);
});
