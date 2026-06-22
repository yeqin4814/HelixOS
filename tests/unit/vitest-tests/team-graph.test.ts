import { describe, it, expect, vi } from 'vitest';
import { AIMessage } from '@langchain/core/messages';

// Mock getLangChainModel - Move BEFORE importing to avoid initialization issues
vi.mock('@/packages/core/agents/src/voltagent-config', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            invoke: vi.fn().mockResolvedValue(new AIMessage({ content: 'Team Synthesis' })),
            withStructuredOutput: vi.fn().mockReturnValue({
                invoke: vi.fn().mockImplementation((input: any) => {
                    const prompt = Array.isArray(input) ? String(input[input.length - 1].content) : String(input);
                    if (prompt.includes('RESULTS')) {
                         return { executiveSummary: 'Executive Summary' };
                    }
                    return {
                        steps: [{ id: '1', agentId: 'quality', task: 'check quality' }],
                        reasoning: 'Need quality check.'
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

import { TeamGraphState, runTeamGraph } from "@/packages/core/agents/src/orchestration/team-graph";
import { executeSemanticSearch } from "@/packages/core/agents/src/semantic/tools";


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
        'insights-agent': { generateText: vi.fn().mockResolvedValue('Insights OK') }
    }
}));

describe('TeamGraph (Hardened v3)', () => {
    it('should initialize with TeamGraphState properties', async () => {
        expect(TeamGraphState).toBeDefined();
    });

    it('should complete the team orchestration workflow for a directive', async () => {
        const result = await runTeamGraph("Audit oncology study and verify accessibility", "test-thread-team");
        
        expect(result.plan).toBeDefined();
        expect(result.results).toBeDefined();
        expect(result.summary).toBeDefined();
    }, 30000);

    it('uses memory gateway searchMemory in semantic tool flow', async () => {
        const memoryGateway = {
            searchMemory: vi.fn().mockResolvedValue({ results: [] })
        };

        await executeSemanticSearch({
            tenantId: 'tenant_test',
            query: 'adr signal',
            memoryGateway,
        });

        expect(memoryGateway.searchMemory).toHaveBeenCalled();
    });
});
