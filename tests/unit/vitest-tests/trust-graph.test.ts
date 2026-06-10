import { describe, it, expect, vi } from 'vitest';
import { TrustGraphState, runTrustGraph } from "@/packages/core/agents/src/orchestration/trust-graph";

// Mock getLangChainModel
vi.mock('@/packages/core/agents/src/voltagent-config', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            withStructuredOutput: vi.fn().mockReturnValue({
                invoke: vi.fn().mockResolvedValue({
                    trustScore: 50,
                    verdict: "Overall trust is moderate.",
                    flags: ["Missing lineage documentation"]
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
        
        expect(result.results.trustScore).toBe(50);
        expect(result.results.verdict).toBeDefined();
        expect(result.status).toBe('completed');
    }, 30000);
});
