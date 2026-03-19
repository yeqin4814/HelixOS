import { describe, it, expect, vi } from 'vitest';
import { HumanMessage, AIMessage } from '@langchain/core/messages';

// Mock getLangChainModel - Move BEFORE importing reporting-graph to avoid initialization issues
vi.mock('../lib/agents/voltagent-config', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            invoke: vi.fn().mockResolvedValue(new AIMessage({ content: 'Compliance Audit: No major gaps found. Citation consistency is high.' })),
            withStructuredOutput: vi.fn().mockReturnValue({
                invoke: vi.fn().mockResolvedValue({
                    abstract: "Mock Abstract",
                    sections: [{ id: '1', title: 'Results', content: 'Significant findings.', citations: ['Ref1'] }]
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

import { ReportingGraphState, runReportingGraph } from '../lib/agents/orchestration/reporting-graph';


vi.mock('../lib/agents/semantic/audit-service', () => ({
    auditService: { logAction: vi.fn().mockResolvedValue({}) }
}));

describe('ReportingGraph (Hardened v3)', () => {
    it('should initialize with ReportingGraphState properties', async () => {
        expect(ReportingGraphState).toBeDefined();
    });

    it('should complete the reporting workflow for a study', async () => {
        const result = await runReportingGraph("ST-001", "Oncology Phase II", { efficacy: 0.85 }, "test-thread-report");
        
        expect(result.status).toBe('completed');
        expect(result.abstract).toBe("Mock Abstract");
        expect(result.signature).toBeDefined();
    }, 30000);
});
