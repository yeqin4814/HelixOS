import { logger } from "@/lib/agents/voltagent-config";
import { StateGraph } from "@langchain/langgraph";
import { 
  evidenceLibrarian, 
  medicalWriter, 
  integrityAuditor,
  tteFrameworkTool
} from "@/lib/agents/evidence-agents";

import { 
  ProtocolAnnotation, 
  type ProtocolState,
  type ProtocolAgent,
  type ProtocolTool
} from "./types";

import { plannerNode } from "./nodes/planner-node";
import { researcherNode } from "./nodes/researcher-node";
import { generatorNode, critiqueNode } from "./nodes/generator-node"; // Consolidating imports

/**
 * Registry of agents required for protocol authoring (DIP)
 */
export interface ProtocolAgents {
  tteTool: ProtocolTool;
  librarian: ProtocolAgent;
  writer: ProtocolAgent;
  auditor: ProtocolAgent;
}

/**
 * Protocol Engine Orchestrator
 * (Phase 2 Refactoring: Decoupled Coordination from Node Implementation)
 */
export class ProtocolOrchestrator {
  private graph: any;
  private agents: ProtocolAgents;

  constructor(agents?: Partial<ProtocolAgents>) {
    // Injectable dependencies for testing and extensibility (DIP)
    this.agents = {
      tteTool: agents?.tteTool || tteFrameworkTool,
      librarian: agents?.librarian || evidenceLibrarian,
      writer: agents?.writer || medicalWriter,
      auditor: agents?.auditor || integrityAuditor
    };
    
    this.graph = this.buildGraph();
  }

  /**
   * Definition of the LangGraph state machine (Planning + Execution Coordination)
   */
  private buildGraph() {
    const workflow = new StateGraph(ProtocolAnnotation)
      .addNode("planner", (state) => plannerNode(state, this.agents.tteTool))
      .addNode("researcher", (state) => researcherNode(state, this.agents.librarian))
      .addNode("generator", (state) => generatorNode(state, this.agents.writer))
      .addNode("critique", (state) => critiqueNode(state, this.agents.auditor))
      .addEdge("__start__", "planner")
      .addEdge("planner", "researcher")
      .addEdge("researcher", "generator")
      .addEdge("generator", "critique")
      .addEdge("critique", "__end__");

    return workflow.compile();
  }

  /**
   * Main entry point to process a protocol draft
   */
  async process(params: { draft: string; threadId: string }) {
    const initialState: ProtocolState = {
      draft: params.draft,
      thread_id: params.threadId,
      tasks: [],
      pico: {},
      research_findings: [],
      draft_content: '',
      audit_notes: [],
      status: 'planning'
    };

    const finalState = await this.graph.invoke(initialState);
    
    return {
      state: finalState,
      tasks: finalState.tasks,
      status: finalState.status
    };
  }
}
