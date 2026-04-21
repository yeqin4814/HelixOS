import { describe, it, expect, vi } from 'vitest';
import { RegistryGraphState, runRegistryGraph } from "@/packages/core/agents/src/orchestration/registry-graph";
import { HumanMessage, AIMessage } from '@langchain/core/messages';

// Mock getLangChainModel
vi.mock('../lib/agents/voltagent-config', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            invoke: vi.fn().mockImplementation(async () => new AIMessage({ content: 'AI Registry Concierge: Here are the models for your task.' })),
            withStructuredOutput: vi.fn().mockReturnValue({
                invoke: vi.fn().mockImplementation(async (messages: any[]) => {
                    const prompt = String(messages[messages.length - 1].content).toLowerCase();
                    if (prompt.includes('search') || prompt.includes('find')) return { intent: 'search' };
                    if (prompt.includes('benchmark')) return { intent: 'benchmark' };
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

// Mock services
vi.mock('../../services/model-registry-service', () => ({
    modelRegistryService: {
        recommendModelsByIntent: vi.fn().mockResolvedValue([{ id: 'mock-model-1', name: 'Mock Model' }]),
        runBenchmark: vi.fn().mockResolvedValue({ score: 0.95 })
    }
}));

vi.mock('../lib/agents/semantic/audit-service', () => ({
    auditService: { logAction: vi.fn().mockResolvedValue({}) }
}));

describe('RegistryGraph (Hardened v3)', () => {
    it('should initialize with RegistryGraphState properties', async () => {
        expect(RegistryGraphState).toBeDefined();
    });

    it('should process a search request and return recommended models', async () => {
        const result = await runRegistryGraph("Find best models for clinical NLP", "test-thread-registry");
        
        expect(result.messages.length).toBeGreaterThan(0);
        expect(result.models.length).toBeGreaterThan(0);
        expect(result.intent).toBe('search');
    }, 30000);
});
