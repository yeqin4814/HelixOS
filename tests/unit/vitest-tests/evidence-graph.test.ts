import { describe, it, expect, vi } from 'vitest';
import { HumanMessage, AIMessage } from '@langchain/core/messages';

// Mock getLangChainModel - Move BEFORE importing to avoid initialization issues
vi.mock('../lib/agents/voltagent-config', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            invoke: vi.fn().mockResolvedValue(new AIMessage({ content: 'Evidence Synthesis' })),
            withStructuredOutput: vi.fn().mockReturnValue({
                invoke: vi.fn().mockResolvedValue({ intent: 'design' })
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

import { EvidenceGraphState, runEvidenceGraph } from "@/packages/core/agents/src/orchestration/evidence-graph";


vi.mock('../lib/agents/semantic/audit-service', () => ({
    auditService: { logAction: vi.fn().mockResolvedValue({}) }
}));

vi.mock('../lib/semantic-registry', () => ({
    getOntologyContextByDomain: vi.fn().mockReturnValue('Mocked Ontology')
}));

vi.mock('../lib/agents/evidence-agents', () => ({
    tteFrameworkTool: { execute: vi.fn().mockResolvedValue({ status: 'OK' }) },
    scenarioTool: { execute: vi.fn().mockResolvedValue({ status: 'OK' }) }
}));


describe('EvidenceGraph (Hardened v3)', () => {
    it('should initialize with EvidenceGraphState properties', async () => {
        expect(EvidenceGraphState).toBeDefined();
    });

    it('should complete the evidence workflow for a request', async () => {
        const result = await runEvidenceGraph("design oncology trial", "test-thread-evidence");
        
        expect(result.intent).toBe('design');
        expect(result.results.design).toBeDefined();
        expect(result.finalResponse).toBeDefined();
    }, 30000);
});
