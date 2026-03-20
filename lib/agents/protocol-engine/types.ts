import { Annotation } from "@langchain/langgraph";

/**
 * Protocol State Schema (State Management)
 */
export const ProtocolAnnotation = Annotation.Root({
  draft: Annotation<string>(),
  pico: Annotation<any>(), // Flexible PICO/TTE data
  tasks: Annotation<{ id: string; title: string }[]>(),
  research_findings: Annotation<string[]>(),
  draft_content: Annotation<string>(),
  audit_notes: Annotation<string[]>(),
  status: Annotation<'planning' | 'researching' | 'drafting' | 'reviewing' | 'completed'>(),
  thread_id: Annotation<string>(),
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
