import { describe, it, expect, vi } from 'vitest';
import { TrustGraphState, runTrustGraph } from "@/packages/core/agents/src/orchestration/trust-graph";
import { HumanMessage, AIMessage } from '@langchain/core/messages';

// Mock getLangChainModel
vi.mock('../lib/agents/voltagent-config', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            withStructuredOutput: vi.fn().mockReturnValue({
                invoke: vi.fn().mockResolvedValue({
                    summary: "Overall trust is high.",
                    topComplianceGaps: [{ area: "Documentation", gap: "Missing lineage" }],
                    agentRecommendation: "Proceed with caution."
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

describe('TrustGraph (Hardened v3)', () => {
    it('should initialize with TrustGraphState properties', async () => {
        expect(TrustGraphState).toBeDefined();
    });

    it('should calculate trust and synthesize report', async () => {
        const mockModels = [
            { id: '1', complianceStatus: 'Compliant', riskLevel: 'Low' },
            { id: '2', complianceStatus: 'Non-Compliant', riskLevel: 'High' }
        ];
        
        const result = await runTrustGraph(mockModels, "test-thread-trust");
        
        expect(result.results.aggregateScore).toBe(50);
        expect(result.results.summary).toBeDefined();
        expect(result.status).toBe('completed');
    }, 30000);
});
