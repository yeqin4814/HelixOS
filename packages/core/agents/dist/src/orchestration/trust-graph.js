import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
import { invokeStructuredModel } from './inference-utils';
import crypto from 'crypto';
/**
 * Trust State (Hardened v3 - LangChain)
 */
export const TrustGraphState = Annotation.Root(Object.assign(Object.assign({}, HelixBaseState), { intent: Annotation(), status: Annotation() }));
// --- NODE FUNCTIONS ---
async function routeNode(state) {
    logger.info(`[TRUST-GRAPH] Routing Blackwell trust request...`);
    const lastMessage = state.messages[state.messages.length - 1];
    const userPrompt = (lastMessage === null || lastMessage === void 0 ? void 0 : lastMessage.content) || "";
    const model = getLangChainModel('fast');
    if (!model)
        throw new Error("LangChain model initialization failed");
    const schema = z.object({
        intent: z.enum(['compliance', 'risk', 'governance', 'unknown'])
    });
    const { result, errors } = await invokeStructuredModel(model, [new HumanMessage(String(userPrompt))], schema, {
        component: "TrustGraph:Router",
        systemMessage: "You are the Helix Blackwell Trust Router. Classify intent into compliance, risk, governance, or unknown.",
        fallbackValue: { intent: 'unknown' }
    });
    return {
        intent: result.intent,
        errors: errors,
        messages: [new AIMessage({ content: `Concierge: Analyzing ${result.intent} trust framework.` })]
    };
}
async function synthesizeNode(state) {
    var _a;
    logger.info(`[TRUST-GRAPH] Synthesizing trust score...`);
    const model = getLangChainModel('default');
    if (!model)
        throw new Error("LangChain model initialization failed");
    const schema = z.object({
        trustScore: z.number().min(0).max(100),
        verdict: z.string(),
        flags: z.array(z.string())
    });
    const { result, errors } = await invokeStructuredModel(model, [
        new SystemMessage(`You are the Helix Blackwell Trust Advisor.`),
        new HumanMessage(`Evaluate trust for: ${(_a = state.messages[0]) === null || _a === void 0 ? void 0 : _a.content}`)
    ], schema, {
        component: "TrustGraph:Synthesis",
        fallbackValue: { trustScore: 0, verdict: "Trust assessment failed", flags: ["Inference Failure"] }
    });
    return {
        results: result,
        finalResponse: `Trust Score: ${result.trustScore}. Verdict: ${result.verdict}`,
        status: 'completed',
        errors: errors,
        messages: [new AIMessage({ content: result.verdict })]
    };
}
// --- GRAPH COMPILATION ---
const workflow = new StateGraph(TrustGraphState)
    .addNode("router", routeNode)
    .addNode("synthesize", synthesizeNode)
    .addEdge(START, "router")
    .addEdge("router", "synthesize")
    .addEdge("synthesize", END);
const checkpointer = new MemorySaver();
export const trustGraph = workflow.compile({ checkpointer });
export async function runTrustGraph(message, threadId = "default-trust") {
    const prompt = typeof message === 'string' ? message : JSON.stringify(message);
    const input = {
        messages: [new HumanMessage(prompt)],
        requestId: crypto.randomUUID(),
        intent: 'unknown',
        results: {},
        auditTrail: [],
        finalResponse: ""
    };
    const result = await trustGraph.invoke(input, { configurable: { thread_id: threadId } });
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "TRUST_GRAPH_EXECUTION",
        decisions: [result.intent, result.finalResponse],
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId }
    });
    return result;
}
//# sourceMappingURL=trust-graph.js.map