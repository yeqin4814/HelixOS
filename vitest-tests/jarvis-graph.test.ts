import { describe, it, expect, vi } from 'vitest';
import { HumanMessage, AIMessage } from '@langchain/core/messages';

// Mock getLangChainModel - Move BEFORE importing to avoid initialization issues
vi.mock('../lib/agents/voltagent-config', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            invoke: vi.fn().mockResolvedValue(new AIMessage({ content: 'Jarvis Synthesis' })),
            withStructuredOutput: vi.fn().mockReturnValue({
                invoke: vi.fn().mockImplementation((input: any) => {
                    const prompt = Array.isArray(input) ? String(input[input.length - 1].content) : String(input);
                    if (prompt.includes('AGENT DATA')) {
                         return {
                            summary: 'Jarvis Summary',
                            cards: [{ id: 'card-1', title: 'Critical Alert', content: 'Oncology study access issue.' }],
                            suggestedFollowUps: ['Audit Oncology Study']
                        };
                    }
                    return {
                        intent: 'action',
                        agents: ['quality', 'search']
                    };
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

vi.mock('../lib/agents/platform-agents', () => ({
    platformAgents: {
        'quality-agent': { generateText: vi.fn().mockResolvedValue('Quality OK') },
        'policy-agent': { generateText: vi.fn().mockResolvedValue('Policy OK') },
        'access-agent': { generateText: vi.fn().mockResolvedValue('Access OK') },
        'kpi-agent': { generateText: vi.fn().mockResolvedValue('KPI OK') },
        'search-agent': { generateText: vi.fn().mockResolvedValue('Search OK') },
        'insights-agent': { generateText: vi.fn().mockResolvedValue('Insights OK') },
        'team-agent': { generateText: vi.fn().mockResolvedValue('Team OK') }
    }
}));

import { JarvisGraphState, runJarvisGraph } from '../lib/agents/orchestration/jarvis-graph';

describe('JarvisGraph (Hardened v3)', () => {
    it('should initialize with JarvisGraphState properties', async () => {
        expect(JarvisGraphState).toBeDefined();
    });

    it('should complete the jarvis command workflow for a request', async () => {
        const result = await runJarvisGraph("Audit oncology study and verify accessibility", "test-thread-jarvis");
        
        expect(result.intent).toBe('action');
        expect(result.agentResponses).toBeDefined();
        expect(result.finalResponse).toBeDefined();
        expect(result.finalResponse.summary).toBe('Jarvis Summary');
    }, 30000);
});
