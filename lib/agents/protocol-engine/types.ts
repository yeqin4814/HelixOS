import { Annotation } from "@langchain/langgraph";
import { HelixBaseState } from "../orchestration/helix-state";

/**
 * Protocol State Schema (State Management)
 * Expanded for Agentic Workflow refinement and traceability.
 */
export const ProtocolAnnotation = Annotation.Root({
  ...HelixBaseState,
  draft: Annotation<string>(),
  pico: Annotation<any>(), // Flexible PICO/TTE data
  tasks: Annotation<{ id: string; title: string }[]>({
    reducer: (a, b) => b ?? a,
    default: () => [],
  }),
  research_findings: Annotation<string[]>({
    reducer: (a, b) => a.concat(b || []),
    default: () => [],
  }),
  draft_content: Annotation<string>(),
  audit_notes: Annotation<string[]>({
    reducer: (a, b) => a.concat(b || []),
    default: () => [],
  }),
  status: Annotation<'planning' | 'researching' | 'drafting' | 'reviewing' | 'refining' | 'completed'>({
    reducer: (a, b) => b ?? a,
    default: () => 'planning',
  }),
  thread_id: Annotation<string>(),
  
  // PRD Expansion Fields
  methodsLog: Annotation<any[]>({
    reducer: (a, b) => a.concat(b || []),
    default: () => [],
  }),
  refinementCount: Annotation<number>({
    reducer: (a, b) => b ?? a,
    default: () => 0,
  }),
  qualityScore: Annotation<number>({
    reducer: (a, b) => b ?? a,
    default: () => 0,
  }),
  studyType: Annotation<'interventional' | 'observational' | 'qualitative' | 'diagnostic' | 'systematic_review' | 'registry' | undefined>({
    reducer: (a, b) => b ?? a,
    default: () => undefined,
  }),
  methodology: Annotation<'RCT' | 'Cohort' | 'Case-Control' | 'Cross-Sectional' | 'Focus-Group' | 'Meta-Analysis' | 'Systematic Review' | 'Scoping Review' | 'Retrospective Chart Review' | 'Survey/Questionnaire' | undefined>({
    reducer: (a, b) => b ?? a,
    default: () => undefined,
  }),
  irbReviewLevel: Annotation<'exempt' | 'expedited' | 'full_board' | undefined>({
    reducer: (a, b) => b ?? a,
    default: () => undefined,
  }),
});


export type ProtocolState = typeof ProtocolAnnotation.State;

export interface ProtocolNodeResponse extends Partial<ProtocolState> {}

/**
 * Interface for Protocol Agents to adhere to DIP
 */
export interface ProtocolAgent {
    generateText: (prompt: string, options?: any) => Promise<{ text: string }>;
}

/**
 * Interface for PICO/TTE Tool
 */
export interface ProtocolTool {
    execute: (params: { concept: string }) => Promise<any>;
}

