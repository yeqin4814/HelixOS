import { logger } from "@/packages/core/agents/src/voltagent-config";
import type { ProtocolState, ProtocolNodeResponse, ProtocolTool } from "../types";

/**
 * Node 1: Planner
 * Responsibility: Extract PICO/TTE framework and define refinement tasks.
 */
export async function plannerNode(
  state: ProtocolState,
  tteTool: ProtocolTool
): Promise<ProtocolNodeResponse> {
  logger.info(`[PLANNER] Defining Target Trial Emulation (TTE) Framework...`);
  
  // 1. Initial PICO/TTE Extraction using specialized tool
  const framework = await tteTool.execute({ concept: state.draft });

  return {
    pico: {
      ...framework,
      comparison: framework.comparator // Map for UI compatibility
    },
    tasks: [
      { id: '1', title: `Validate population: ${framework.population}` },
      { id: '2', title: `Benchmark intervention: ${framework.intervention}` }
    ],
    methodsLog: [{
      id: crypto.randomUUID(),
      agent: 'Planner Agent',
      action: 'Target Trial Emulation (TTE) Decomposition',
      detail: `Decomposed draft into PICO framework: ${framework.studyName}. Defined 2 critical sub-tasks.`,
      timestamp: new Date().toLocaleTimeString(),
      type: 'thought'
    }],
    status: 'researching'
  };
}
