import { Workflow } from '@mastra/core/workflows';

/**
 * Global Search Workflow Stub (MASTRA Migration Phase 4)
 * 
 * TODO: Implement actual multi-step logic (classifier -> search -> synthesis)
 */
export const searchWorkflow = new Workflow({
  id: 'search-workflow',
  config: {
    schema: {} // Basic config
  }
});

// Since Mastra expects steps, we add a dummy Step if needed, 
// but for a stub, we just need the object to exist.
// (In reality, search-orchestrator.ts calls workFlow.createRun())
