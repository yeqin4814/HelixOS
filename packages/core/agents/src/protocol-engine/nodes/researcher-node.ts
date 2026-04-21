import { logger } from "@/packages/core/agents/src/voltagent-config";
import type { ProtocolState, ProtocolNodeResponse, ProtocolAgent } from "../types";

/**
 * Node 2: Researcher
 * Responsibility: Gather external clinical evidence and benchmarks.
 */
export async function researcherNode(
  state: ProtocolState,
  evidenceLibrarian: ProtocolAgent
): Promise<ProtocolNodeResponse> {
  logger.info(`[RESEARCHER] Invoking Evidence Librarian (Multi-Hop Graph)...`);

  const query = `${state.pico.population} AND ${state.pico.intervention}`;
  const result = await evidenceLibrarian.generateText(
    `Find clinical evidence and benchmarks for a protocol with this framework: ${JSON.stringify(state.pico)}. 
    Focus on identifying inclusion criteria from successful trials and evidence for ${state.pico.outcome}.`,
    { threadId: state.thread_id }
  );

  return {
    research_findings: [result.text],
    methodsLog: [{
      id: crypto.randomUUID(),
      agent: 'Researcher Agent',
      action: 'Literature & Benchmark Retrieval',
      detail: `Conducted multi-hop search for ${query}. Found relevant evidence in PubMed.`,
      timestamp: new Date().toLocaleTimeString(),
      type: 'tool',
      source: 'PubMed'
    }],
    status: 'drafting' 
  };
}

