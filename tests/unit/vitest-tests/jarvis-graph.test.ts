import { describe, it, expect, vi } from 'vitest';
import { HumanMessage, AIMessage } from '@langchain/core/messages';

// Mock getLangChainModel - Move BEFORE importing to avoid initialization issues
vi.mock('@/packages/core/agents/src/voltagent-config', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            invoke: vi.fn().mockResolvedValue(new AIMessage({ content: 'Jarvis Synthesis' })),
            withStructuredOutput: vi.fn().mockReturnValue({
                invoke: vi.fn().mockResolvedValue({
                    intent: 'action',
                    agents: ['quality', 'search'],
                    summary: 'Jarvis Summary',
                    cards: [{ id: 'card-1', title: 'Critical Alert', content: 'Oncology study access issue.' }],
                    suggestedFollowUps: ['Audit Oncology Study']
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

vi.mock('@/packages/core/agents/src/semantic/audit-service', () => ({
    auditService: { logAction: vi.fn().mockResolvedValue({}) }
}));

vi.mock('@/packages/core/agents/src/platform-agents', () => ({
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

import { JarvisOrchestrator } from "@/packages/core/agents/src/jarvis-orchestrator";

describe('JarvisOrchestrator (Hardened v3)', () => {
    it('should complete the jarvis command workflow for a request', async () => {
        const orchestrator = new JarvisOrchestrator();
        const result = await orchestrator.execute("Audit oncology study and verify accessibility", "test-thread-jarvis");
        
        expect(result.summary).toBe('Jarvis Summary');
        expect(result.cards).toBeDefined();
        expect(result.cards.length).toBeGreaterThan(0);
    }, 30000);
});

