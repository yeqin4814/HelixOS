import { describe, it, expect, vi } from 'vitest';
import { SearchGraphState, runSearchGraph } from "@/packages/core/agents/src/orchestration/search-graph";
import { AIMessage } from '@langchain/core/messages';

// Mock getLangChainModel
vi.mock('@/packages/core/agents/src/voltagent-config', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            invoke: vi.fn().mockImplementation(async () => new AIMessage({ content: 'Search findings summarized.' })),
            withStructuredOutput: vi.fn().mockReturnValue({
                invoke: vi.fn().mockImplementation(async (messages: any[]) => {
                    const prompt = String(messages[messages.length - 1].content).toLowerCase();
                    if (prompt.includes('discovery') || prompt.includes('find') || prompt.includes('search')) return { intent: 'discovery' };
                    if (prompt.includes('recommendation') || prompt.includes('suggest')) return { intent: 'recommendation' };
                    return { intent: 'unknown' };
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


// Mock sub-agents
vi.mock('@/packages/core/agents/src/search/sub-agents', () => ({
    crawlerAgent: { generateText: vi.fn().mockResolvedValue({ state: { found: 10 } }) },
    indexerAgent: { generateText: vi.fn().mockResolvedValue({ state: { indexed: true } }) },
    semanticistAgent: { generateText: vi.fn().mockResolvedValue({ state: { related: [] } }) }
}));

vi.mock('@/packages/core/agents/src/semantic/audit-service', () => ({
    auditService: { logAction: vi.fn().mockResolvedValue({}) }
}));

describe('SearchGraph (Hardened v3)', () => {
    it('should initialize with HelixBaseState properties', async () => {
        expect(SearchGraphState).toBeDefined();
    });

    it('should process a discovery request and return results', async () => {
        const result = await runSearchGraph("Find all clinical datasets for oncology", "test-thread-search");
        console.log('Final Result State:', JSON.stringify({
            intent: result.intent,
            results: result.results,
            msgCount: result.messages.length
        }, null, 2));
        
        expect(result.messages.length).toBeGreaterThan(0);
        
        const resKeys = Object.keys(result.results || {});
        expect(result.results.crawler, `Intent: ${result.intent}. Found keys in results: ${resKeys.join(', ')}`).toBeDefined();
    }, 30000);
});

