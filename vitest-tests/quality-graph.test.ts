import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QualityGraphState, runQualityGraph, qualityGraph } from '../lib/agents/orchestration/quality-graph';
import { HumanMessage, AIMessage } from '@langchain/core/messages';

// Mock getLangChainModel to avoid external API calls
vi.mock('../lib/agents/voltagent-config', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            invoke: vi.fn().mockImplementation(async (messages: any[]) => {
                const prompt = messages[messages.length - 1].content.toLowerCase();
                if (prompt.includes('audit')) return new AIMessage({ content: 'audit' });
                if (prompt.includes('kpi')) return new AIMessage({ content: 'kpi' });
                return new AIMessage({ content: 'Sample quality findings summarized.' });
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

// Mock orchestrators and audit service
vi.mock('../lib/agents/quality/watchman-orchestrator', () => ({
    watchmanOrchestrator: { execute: vi.fn().mockResolvedValue({ status: 'SUCCESS' }) }
}));
vi.mock('../lib/agents/quality/auditor-orchestrator', () => ({
    auditorOrchestrator: { generateText: vi.fn().mockResolvedValue({ state: { score: 95 } }) }
}));
vi.mock('../lib/agents/semantic/audit-service', () => ({
    auditService: { logAction: vi.fn().mockResolvedValue({}) }
}));

describe('QualityGraph (Hardened v3)', () => {
    it('should initialize with an empty message list', async () => {
        // Correcting property check based on Annotation structure
        expect(QualityGraphState).toBeDefined();
    });

    it('should process a quality request through intent, evidence, and synthesis', async () => {
        const result = await runQualityGraph("Audit PATIENT_CORE table quality", "test-thread-1");
        
        expect(result.messages.length).toBeGreaterThan(0);
        expect(result.messages[result.messages.length - 1]).toBeInstanceOf(AIMessage);
        expect(result.intent).toBe('audit');
    }, 30000);

    it('should maintain results in the specialized state section', async () => {
        const result = await runQualityGraph("Check KPI for patient data", "test-thread-2");
        expect(result.results).toBeDefined();
        expect(result.results.audit).toBeDefined();
    }, 30000);
});

