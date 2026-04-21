import { describe, it, expect, beforeEach } from 'vitest';
import { ProtocolOrchestrator } from '@/packages/core/agents/src/protocol-engine/orchestrator';
import dotenv from 'dotenv';
import path from 'path';

// Load .env.local
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

import { vi } from 'vitest';

vi.mock('@/packages/core/agents/src/voltagent-config', () => {
  return {
    getLangChainModel: vi.fn(),
    defaultModel: {},
    reasoningModel: {},
    fastModel: {},
    logger: {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
      debug: vi.fn(),
    }
  };
});

vi.mock('@/packages/core/agents/src/evidence-agents', () => {
  return {
    evidenceLibrarian: {
      generateText: vi.fn().mockResolvedValue({ 
        text: 'Found evidence for HFpEF and SGLT2 reduction in CV death.' 
      })
    },
    medicalWriter: {
      generateText: vi.fn().mockResolvedValue({ 
        text: 'Drafted Protocol for HFpEF.' 
      })
    },
    integrityAuditor: {
      generateText: vi.fn().mockResolvedValue({ 
        text: 'Audit passed. Protocol is ICH-GCP compliant.' 
      })
    },
    tteFrameworkTool: {
      execute: vi.fn().mockResolvedValue({
        population: 'Patients with HFpEF',
        intervention: 'SGLT2 inhibitors',
        comparator: 'Standard of Care',
        outcome: 'CV Death'
      })
    }
  };
});

vi.mock('@langchain/core/output_parsers', () => ({
  JsonOutputParser: class { pipe() { return this; } invoke() { return {}; } }
}));

vi.mock('@langchain/core/prompts', () => ({
  PromptTemplate: { fromTemplate: vi.fn(() => ({ pipe: vi.fn(), invoke: vi.fn() })) }
}));

describe('ProtocolOrchestrator', () => {
  it('should initialize with a draft and identify refinement tasks', async () => {
    const orchestrator = new ProtocolOrchestrator();
    
    const initialDraft = "PICO: Patients with HFpEF. Intervention: SGLT2. Outcome: CV Death.";
    
    const result = await orchestrator.process({
      draft: initialDraft,
      threadId: 'test-thread-1'
    });

    expect(result.state).toBeDefined();
    expect(result.tasks.length).toBeGreaterThan(0);
    // Check for PICO extraction
    expect(result.state.pico).toBeDefined();
    expect(result.state.pico.population).toContain('HFpEF');
    expect(result.state.pico.intervention).toContain('SGLT2');

    // Check for research tasks
    expect(result.state.research_findings).toBeDefined();
    expect(result.state.research_findings.length).toBeGreaterThan(0);

    // Check for draft and audit
    expect(result.state.draft_content).toBeDefined();
    expect(result.state.audit_notes).toBeDefined();
    expect(result.status).toBe('completed');
  }, 60000);
});
