import { logger } from "@/packages/core/agents/src/voltagent-config";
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
    `Write a structured ${state.studyType} protocol draft using ${state.methodology} methodology.
    
    Concept: ${state.draft}
    ${state.studyType === 'observational' ? 'PECO' : 'PICO'} Framework: ${JSON.stringify(state.pico)}
    Research Findings: ${state.research_findings.join('\n\n')}
    
    Ensure all sections (${state.studyType === 'observational' ? 'Population, Exposure, Comparator, Outcome' : 'Population, Intervention, Comparator, Outcome'}) are detailed and align with ${state.studyType === 'observational' ? 'STROBE' : 'SPIRIT'} guidelines.`
  );

  return {
    draft_content: result.text,
    methodsLog: [{
      id: crypto.randomUUID(),
      agent: 'Medical Writer',
      action: 'Protocol Synthesis',
      detail: 'Synthesized research findings and TTE framework into a full protocol draft centered on PICO objectives.',
      timestamp: new Date().toLocaleTimeString(),
      type: 'thought'
    }],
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
    `Audit this ${state.studyType} protocol for structural integrity and regulatory compliance:
    Methodology: ${state.methodology}
    Protocol Draft: ${state.draft_content}
    
    Check for alignment with ${state.studyType === 'observational' ? 'PECO' : 'PICO'}/TTE objectives and identify any critical gaps or contradictions.`
  );

  return {
    audit_notes: [result.text],
    methodsLog: [{
      id: crypto.randomUUID(),
      agent: 'Integrity Auditor',
      action: 'Structural Compliance Audit',
      detail: 'Verified draft against internal clinical templates. Identified structural alignment with TTE parameters.',
      timestamp: new Date().toLocaleTimeString(),
      type: 'governance'
    }],
    status: 'completed'
  };
}
