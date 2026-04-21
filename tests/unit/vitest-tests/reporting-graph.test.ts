import { describe, it, expect, vi } from 'vitest';
import { HumanMessage, AIMessage } from '@langchain/core/messages';

// Mock getLangChainModel - Move BEFORE importing reporting-graph to avoid initialization issues
vi.mock('@/packages/core/agents/src/voltagent-config', async (importOriginal) => {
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
        instrumentedGenerateText: vi.fn().mockImplementation(async (args) => {
            if (args.taskName === 'reporting-drafting') {
                return {
                    object: {
                        abstract: "Mock Abstract",
                        sections: [{ id: '1', title: 'Results', content: 'Significant findings.', citations: ['Ref1'], status: 'draft' }]
                    }
                };
            }
            if (args.taskName === 'reporting-audit') {
                return {
                    object: {
                        feedback: 'Good',
                        complianceScore: 100,
                        status: 'signing'
                    }
                };
            }
            return { object: {} };
        }),
        logger: {
            info: vi.fn(),
            warn: vi.fn(),
            error: vi.fn(),
            debug: vi.fn(),
        }
    };
});

import { ReportingStateAnnotation, runReportingGraph } from "@/packages/core/agents/src/orchestration/reporting-graph";


vi.mock('../lib/agents/semantic/audit-service', () => ({
    auditService: { logAction: vi.fn().mockResolvedValue({}) }
}));

describe('ReportingGraph (Hardened v3)', () => {
    it('should initialize with ReportingState properties', async () => {
        expect(ReportingStateAnnotation).toBeDefined();
    });

    it('should complete the reporting workflow for a study', async () => {
        const result = await runReportingGraph("ST-001", "Oncology Phase III Study", "test-thread-3");
        
        expect(result.signing?.finalStatus).toBe('completed');
        expect(result.draft?.abstract).toBe("Mock Abstract");
        expect(result.signing?.signature).toBeDefined();
    }, 30000);
});
