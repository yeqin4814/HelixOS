import { logger } from "@/lib/agents/voltagent-config";
import { StateGraph, END } from "@langchain/langgraph";
import { 
  evidenceLibrarian, 
  medicalWriter, 
  integrityAuditor,
  tteFrameworkTool,
  regulatoryReportingAgent
} from "@/lib/agents/evidence-agents";

import { 
  ProtocolAnnotation, 
  type ProtocolState,
  type ProtocolAgent,
  type ProtocolTool
} from "./types";

import { plannerNode } from "./nodes/planner-node";

import { researcherNode } from "./nodes/researcher-node";
import { generatorNode, critiqueNode } from "./nodes/generator-node";
import { validatorNode } from "./nodes/validator-node";
import { decisionTreeNode } from "./nodes/decision-tree-node";
import { riskEvaluatorNode } from "./nodes/risk-evaluator-node";


/**
 * Registry of agents required for protocol authoring (DIP)
 */
export interface ProtocolAgents {
  tteTool: ProtocolTool;
  librarian: ProtocolAgent;
  writer: ProtocolAgent;
  auditor: ProtocolAgent;
  regulatory: ProtocolAgent;
}

/**
 * Protocol Engine Orchestrator
 * (Phase 3: Iterative Refinement & Regulatory Validation)
 */
export class ProtocolOrchestrator {
  private graph: any;
  private agents: ProtocolAgents;

  constructor(agents?: Partial<ProtocolAgents>) {
    // Injectable dependencies for testing and extensibility (DIP)
    this.agents = {
      tteTool: agents?.tteTool || tteFrameworkTool,
      librarian: agents?.librarian || (evidenceLibrarian as any),
      writer: agents?.writer || (medicalWriter as any),
      auditor: agents?.auditor || (integrityAuditor as any),
      regulatory: agents?.regulatory || (regulatoryReportingAgent as any)
    };
    
    this.graph = this.buildGraph();
  }

  /**
   * Definition of the LangGraph state machine (Planning + Execution Coordination)
   */
  private buildGraph() {
    const workflow = new StateGraph(ProtocolAnnotation)
      .addNode("decision_tree", (state) => decisionTreeNode(state))
      .addNode("planner", (state) => plannerNode(state, this.agents.tteTool))
      .addNode("researcher", (state) => researcherNode(state, this.agents.librarian))
      .addNode("generator", (state) => generatorNode(state, this.agents.writer))
      .addNode("critique", (state) => critiqueNode(state, this.agents.auditor))
      .addNode("validator", (state) => validatorNode(state, this.agents.regulatory))
      .addNode("risk_evaluator", (state) => riskEvaluatorNode(state))
      
      .addEdge("__start__", "decision_tree")
      .addEdge("decision_tree", "planner")
      .addEdge("planner", "researcher")
      .addEdge("researcher", "generator")
      .addEdge("generator", "critique")
      .addEdge("critique", "validator")

      
      // Conditional refinement loop based on Validator's response and count
      .addConditionalEdges("validator", (state) => {
        if (state.status === 'refining' && state.refinementCount < 3) {
          logger.info(`[ORCHESTRATOR] Refinement needed (Count: ${state.refinementCount}). Routing to Generator.`);
          return "generator";
        }
        return "evaluator";
      }, {
        "generator": "generator",
        "evaluator": "risk_evaluator"
      })
      .addEdge("risk_evaluator", END);


    return workflow.compile();
  }

  /**
   * Main entry point to process a protocol draft
   */
  async process(params: { draft: string; threadId: string }) {
    const initialState: ProtocolState = {
      requestId: crypto.randomUUID(),
      draft: params.draft,
      thread_id: params.threadId,
      tasks: [],
      pico: {},
      research_findings: [],
      draft_content: '',
      audit_notes: [],
      messages: [],
      results: {},
      auditTrail: [],
      errors: [],
      status: 'planning',
      finalResponse: '',
      // Expansion Fields
      studyType: undefined,
      methodology: undefined,
      irbReviewLevel: undefined,

      methodsLog: [],
      refinementCount: 0,
      qualityScore: 0
    };


    const finalState = await this.graph.invoke(initialState);
    
    return {
      state: finalState,
      tasks: finalState.tasks,
      status: finalState.status,
      qualityScore: finalState.qualityScore,
      iterations: finalState.refinementCount,
      studyType: finalState.studyType,
      methodology: finalState.methodology,
      irbReviewLevel: finalState.irbReviewLevel
    };
  }
}


