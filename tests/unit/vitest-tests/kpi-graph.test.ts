import { describe, it, expect, vi } from 'vitest';
import { KPIGraphState, runKPIGraph } from "@/packages/core/agents/src/orchestration/kpi-graph";
import { AIMessage } from '@langchain/core/messages';

// Mock getLangChainModel
vi.mock('@/packages/core/agents/src/voltagent-config', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            invoke: vi.fn().mockImplementation(async () => new AIMessage({ content: 'KPI Analysis: Your metrics show a 15% increase in efficiency.' })),
            withStructuredOutput: vi.fn().mockReturnValue({
                invoke: vi.fn().mockImplementation(async (messages: any[]) => {
                    const prompt = String(messages[messages.length - 1].content).toLowerCase();
                    if (prompt.includes('forecast')) return { intent: 'forecast' };
                    if (prompt.includes('alert')) return { intent: 'alert' };
                    return { intent: 'query' };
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
vi.mock('../lib/agents/kpi/sub-agents', () => ({
    calculatorAgent: { generateText: vi.fn().mockResolvedValue({ state: { calc: 'done' } }) },
    forecasterAgent: { generateText: vi.fn().mockResolvedValue({ state: { forecast: 'likely' } }) },
    alerterAgent: { generateText: vi.fn().mockResolvedValue({ state: { alerts: [] } }) }
}));

vi.mock('@/packages/core/agents/src/semantic/audit-service', () => ({
    auditService: { logAction: vi.fn().mockResolvedValue({}) }
}));

describe('KPIGraph (Hardened v3)', () => {
    it('should initialize with KPIGraphState properties', async () => {
        expect(KPIGraphState).toBeDefined();
    });

    it('should process a query request and return results', async () => {
        const result = await runKPIGraph("What was the efficiency last month?", "test-thread-kpi");
        
        expect(result.messages.length).toBeGreaterThan(0);
        expect(result.results.calculator).toBeDefined();
        expect(result.intent).toBe('query');
    }, 30000);
});
