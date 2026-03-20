import { logger } from "@/lib/agents/voltagent-config";
import type { ProtocolState, ProtocolNodeResponse, ProtocolAgent } from "../types";

/**
 * Node 3: Generator
 * Responsibility: Synthesize all findings into a structured protocol draft.
 */
export async function generatorNode(
  state: ProtocolState,
  writerAgent: ProtocolAgent
): Promise<ProtocolNodeResponse> {
  logger.info(`[GENERATOR] Invoking Medical Writer for protocol drafting...`);

  const result = await writerAgent.generateText(
    `Write a structured clinical protocol draft based on:
    Concept: ${state.draft}
    TTE Framework: ${JSON.stringify(state.pico)}
    Research Findings: ${state.research_findings.join('\n\n')}
    
    Ensure all sections (Population, Intervention, Comparator, Outcome) are detailed.`
  );

  return {
    draft_content: result.text,
    status: 'reviewing'
  };
}

/**
 * Node 4: Critique
 * Responsibility: Audit the draft for structural and regulatory compliance.
 */
export async function critiqueNode(
  state: ProtocolState,
  integrityAgent: ProtocolAgent
): Promise<ProtocolNodeResponse> {
  logger.info(`[CRITIQUE] Invoking Integrity Auditor for compliance check...`);

  const result = await integrityAgent.generateText(
    `Audit this medical protocol for structural integrity and regulatory compliance:
    Protocol Draft: ${state.draft_content}
    
    Check for alignment with PICO/TTE objectives and identify any critical gaps or contradictions.`
  );

  return {
    audit_notes: [result.text],
    status: 'completed'
  };
}
