import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
import { invokeStructuredModel } from './inference-utils';
import crypto from 'crypto';
/**
 * Insights State (Hardened v3 - LangChain)
 */
export const InsightsGraphState = Annotation.Root(Object.assign(Object.assign({}, HelixBaseState), { intent: Annotation() }));
// --- NODE FUNCTIONS ---
async function routeNode(state) {
    logger.info(`[INSIGHTS-GRAPH] Routing Blackwell insights request...`);
    const lastMessage = state.messages[state.messages.length - 1];
    const userPrompt = (lastMessage === null || lastMessage === void 0 ? void 0 : lastMessage.content) || "";
    const model = getLangChainModel('fast');
    if (!model)
        throw new Error("LangChain model initialization failed");
    const schema = z.object({
        intent: z.enum(['concierge', 'simulator', 'artist', 'storyteller', 'unknown'])
    });
    const { result, errors } = await invokeStructuredModel(model, [new HumanMessage(String(userPrompt))], schema, {
        component: "InsightsGraph:Router",
        systemMessage: "You are the Helix Blackwell Insights Router. Classify intent into concierge, simulator, artist, storyteller, or unknown.",
        fallbackValue: { intent: 'unknown' }
    });
    return {
        intent: result.intent,
        errors: errors,
        messages: [new AIMessage({ content: `Concierge: Exploring Blackwell ${result.intent} insights.` })]
    };
}
async function executeNode(state) {
    logger.info(`[INSIGHTS-GRAPH] Executing insights for ${state.intent}...`);
    return {
        results: { status: "Insights generated successfully" },
        finalResponse: `Insights for ${state.intent} delivered.`,
        messages: [new AIMessage({ content: "Strategic insights for Blackwell throughput finalized." })]
    };
}
// --- GRAPH COMPILATION ---
const workflow = new StateGraph(InsightsGraphState)
    .addNode("router", routeNode)
    .addNode("execute", executeNode)
    .addEdge(START, "router")
    .addEdge("router", "execute")
    .addEdge("execute", END);
const checkpointer = new MemorySaver();
export const insightsGraph = workflow.compile({ checkpointer });
export async function runInsightsGraph(message, threadId = "default-insights") {
    const input = {
        messages: [new HumanMessage(message)],
        requestId: crypto.randomUUID(),
        intent: 'unknown',
        results: {},
        auditTrail: [],
        finalResponse: ""
    };
    const result = await insightsGraph.invoke(input, { configurable: { thread_id: threadId } });
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "INSIGHTS_GRAPH_EXECUTION",
        decisions: [result.intent],
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId }
    });
    return result;
}
//# sourceMappingURL=insights-graph.js.map