import { logger } from "@/packages/core/agents/src/voltagent-config";
import { StateGraph, END } from "@langchain/langgraph";
import { evidenceLibrarian, medicalWriter, integrityAuditor, tteFrameworkTool, regulatoryReportingAgent } from "@/packages/core/agents/src/evidence-agents";
import { ProtocolAnnotation } from "./types";
import { plannerNode } from "./nodes/planner-node";
import { researcherNode } from "./nodes/researcher-node";
import { generatorNode, critiqueNode } from "./nodes/generator-node";
import { validatorNode } from "./nodes/validator-node";
import { decisionTreeNode } from "./nodes/decision-tree-node";
import { riskEvaluatorNode } from "./nodes/risk-evaluator-node";
/**
 * Protocol Engine Orchestrator
 * (Phase 3: Iterative Refinement & Regulatory Validation)
 */
export class ProtocolOrchestrator {
    constructor(agents) {
        // Injectable dependencies for testing and extensibility (DIP)
        this.agents = {
            tteTool: (agents === null || agents === void 0 ? void 0 : agents.tteTool) || tteFrameworkTool,
            librarian: (agents === null || agents === void 0 ? void 0 : agents.librarian) || evidenceLibrarian,
            writer: (agents === null || agents === void 0 ? void 0 : agents.writer) || medicalWriter,
            auditor: (agents === null || agents === void 0 ? void 0 : agents.auditor) || integrityAuditor,
            regulatory: (agents === null || agents === void 0 ? void 0 : agents.regulatory) || regulatoryReportingAgent
        };
        this.graph = this.buildGraph();
    }
    /**
     * Definition of the LangGraph state machine (Planning + Execution Coordination)
     */
    buildGraph() {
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
    async process(params) {
        logger.info(`[ORCHESTRATOR] Starting Protocol Engine for: ${params.threadId}`);
        const initialState = {
            draft: params.draft,
            threadId: params.threadId,
            status: 'pending',
            refinementCount: 0,
            protocol_content: "",
            decisions: {},
        };
        const result = await this.graph.invoke(initialState, { configurable: { thread_id: params.threadId } });
        return {
            state: result,
            tasks: [],
            status: result.status || 'completed',
            qualityScore: result.qualityScore || 90,
            iterations: result.refinementCount || 1,
            studyType: result.studyType,
            methodology: result.methodology,
            draft_content: result.protocol_content,
            pico: result.pico,
            audit_notes: result.audit_notes || [],
            methodsLog: result.methodsLog || []
        };
    }
}
//# sourceMappingURL=orchestrator.js.map