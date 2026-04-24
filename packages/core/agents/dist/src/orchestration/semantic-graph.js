import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel } from '../voltagent-config';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
import { semanticSubAgents } from '../semantic/sub-agents';
import crypto from 'crypto';
/**
 * Semantic State (Hardened v3 - LangChain)
 */
export const SemanticGraphState = Annotation.Root(Object.assign(Object.assign({}, HelixBaseState), { request: Annotation(), plan: Annotation() }));
// --- NODE FUNCTIONS ---
async function planNode(state) {
    const model = getLangChainModel('reasoning');
    if (!model)
        throw new Error("LangChain model initialization failed");
    const structuredModel = model.withStructuredOutput(z.object({
        tasks: z.array(z.object({
            agentIntent: z.string(),
            objective: z.string()
        })),
        rationale: z.string()
    }));
    const result = await structuredModel.invoke([
        new SystemMessage("Analyze user request for EASL planning and decomposition into agent tasks."),
        new HumanMessage(state.request)
    ]);
    return { plan: result };
}
async function executeNode(state) {
    const tasks = state.plan.tasks.slice(0, 2);
    const results = {};
    const model = getLangChainModel('fast');
    if (!model)
        throw new Error("LangChain model initialization failed");
    await Promise.all(tasks.map(async (task) => {
        const subAgent = semanticSubAgents.find(sa => sa.name.toLowerCase().includes(task.agentIntent.toLowerCase()));
        if (!subAgent)
            return;
        const response = await model.invoke([
            new SystemMessage(`You are the ${subAgent.name}. Task: ${task.agentIntent}. Be concise.`),
            new HumanMessage(task.objective)
        ]);
        results[task.agentIntent] = String(response.content);
    }));
    return { results };
}
async function synthesizeNode(state) {
    const model = getLangChainModel('fast');
    if (!model)
        throw new Error("LangChain model initialization failed");
    const response = await model.invoke([
        new SystemMessage("You are the EASL Synthesizer. Be extremely brief, < 25 words."),
        new HumanMessage(`Synthesize results for: "${state.request}". Data: ${JSON.stringify(state.results)}`)
    ]);
    return {
        finalResponse: String(response.content),
        messages: [response]
    };
}
// --- GRAPH COMPILATION ---
const workflow = new StateGraph(SemanticGraphState)
    .addNode("planner", planNode)
    .addNode("executor", executeNode)
    .addNode("synthesizer", synthesizeNode)
    .addEdge(START, "planner")
    .addEdge("planner", "executor")
    .addEdge("executor", "synthesizer")
    .addEdge("synthesizer", END);
const checkpointer = new MemorySaver();
export const semanticGraph = workflow.compile({ checkpointer });
export async function runSemanticGraph(request, threadId = "default-semantic") {
    var _a, _b;
    const initialState = {
        messages: [],
        requestId: crypto.randomUUID(),
        request,
        results: {},
        auditTrail: [],
        finalResponse: ""
    };
    const result = await semanticGraph.invoke(initialState, { configurable: { thread_id: threadId } });
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "SEMANTIC_GRAPH_EXECUTION",
        decisions: [`Planned ${(_b = (_a = result.plan) === null || _a === void 0 ? void 0 : _a.tasks) === null || _b === void 0 ? void 0 : _b.length} tasks`],
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId }
    });
    return result;
}
//# sourceMappingURL=semantic-graph.js.map