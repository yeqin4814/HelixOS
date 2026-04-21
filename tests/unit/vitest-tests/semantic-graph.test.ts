import { describe, it, expect, vi } from 'vitest';
import { HumanMessage, AIMessage } from '@langchain/core/messages';

// Mock getLangChainModel - Move BEFORE importing to avoid initialization issues
vi.mock('../lib/agents/voltagent-config', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getLangChainModel: vi.fn().mockReturnValue({
            invoke: vi.fn().mockResolvedValue(new AIMessage({ content: 'Semantic Synthesis' })),
            withStructuredOutput: vi.fn().mockReturnValue({
                invoke: vi.fn().mockResolvedValue({
                    tasks: [{ agentIntent: 'medical', objective: 'find codes' }],
                    rationale: 'Planning for medical request.'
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

import { SemanticGraphState, runSemanticGraph } from "@/packages/core/agents/src/orchestration/semantic-graph";


vi.mock('../lib/agents/semantic/audit-service', () => ({
    auditService: { logAction: vi.fn().mockResolvedValue({}) }
}));

vi.mock('../lib/agents/semantic/sub-agents', () => ({
    semanticSubAgents: [{ name: 'Medical Agent' }]
}));

describe('SemanticGraph (Hardened v3)', () => {
    it('should initialize with SemanticGraphState properties', async () => {
        expect(SemanticGraphState).toBeDefined();
    });

    it('should complete the semantic workflow for a request', async () => {
        const result = await runSemanticGraph("ICD-10 codes for asthma", "test-thread-semantic");
        
        expect(result.plan).toBeDefined();
        expect(result.results).toBeDefined();
        expect(result.finalResponse).toBeDefined();
    }, 30000);
});
