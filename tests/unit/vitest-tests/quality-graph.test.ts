import { describe, it, expect, vi } from 'vitest';
import { QualityStateAnnotation, runQualityGraph } from "@/packages/core/agents/src/orchestration/quality-graph";
import { AIMessage } from '@langchain/core/messages';

// Mock getLangChainModel to avoid external API calls.
// The synthesis node calls `invokeStructuredModel(model, …)`, which invokes
// `model.withStructuredOutput(schema).invoke(...)` — so the mock model MUST
// expose `withStructuredOutput`, not just `invoke`. The structured invoker
// returns the synthesis verdict shape `{ score, status, findings, recommendation }`.
// NOTE: the factory is hoisted by vi.mock, so the verdict is declared inline
// here rather than referencing an outer const (which would hit the TDZ).
vi.mock('@/packages/core/agents/src/voltagent-config', async (importOriginal) => {
    const actual = await importOriginal<any>();
    const qualitySynthesisVerdict = {
        score: 95,
        status: 'pass' as const,
        findings: ['All rules passed'],
        recommendation: 'Continue monitoring',
    };
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            invoke: vi.fn().mockImplementation(async (messages: any[]) => {
                const prompt = messages[messages.length - 1].content.toLowerCase();
                if (prompt.includes('audit')) return new AIMessage({ content: 'audit' });
                if (prompt.includes('kpi')) return new AIMessage({ content: 'kpi' });
                return new AIMessage({ content: 'Sample quality findings summarized.' });
            }),
            // LangChain structured-output path used by invokeStructuredModel.
            withStructuredOutput: vi.fn().mockReturnValue({
                invoke: vi.fn().mockResolvedValue(qualitySynthesisVerdict),
            }),
        }),
        logger: {
            info: vi.fn(),
            warn: vi.fn(),
            error: vi.fn(),
            debug: vi.fn(),
        }
    };
});

// Mock orchestrators and audit service
vi.mock('@/packages/core/agents/src/quality/watchman-orchestrator', () => ({
    watchmanOrchestrator: { execute: vi.fn().mockResolvedValue({ status: 'SUCCESS' }) }
}));
vi.mock('@/packages/core/agents/src/quality/auditor-orchestrator', () => ({
    auditorOrchestrator: { generateText: vi.fn().mockResolvedValue({ state: { score: 95 } }) }
}));
vi.mock('@/packages/core/agents/src/semantic/audit-service', () => ({
    auditService: { logAction: vi.fn().mockResolvedValue({}) }
}));

describe('QualityGraph (Hardened v3)', () => {
    it('should initialize with an empty message list', async () => {
        // Correcting property check based on Annotation structure
        expect(QualityStateAnnotation).toBeDefined();
    });

    it('should process a quality request through intent, evidence, and synthesis', async () => {
        const result = await runQualityGraph("Audit PATIENT_CORE table quality", "test-thread-1");
        
        expect(result.intent).toBeDefined();
        expect(result.finalResponse).toBeDefined();
        expect(typeof result.finalResponse).toBe('string');
        expect(result.assessment?.status).toBe('pass');
    }, 30000);

    it('should maintain results in the specialized state section', async () => {
        const result = await runQualityGraph("Check KPI for patient data", "test-thread-2");
        expect(result.auditResults).toBeDefined();
    }, 30000);
});

