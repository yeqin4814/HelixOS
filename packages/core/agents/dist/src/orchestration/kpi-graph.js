import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { calculatorAgent, forecasterAgent, alerterAgent } from '../kpi/sub-agents';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
import crypto from 'crypto';
/**
 * KPIGraphState (Hardened v3 - LangChain)
 */
export const KPIGraphState = Annotation.Root(Object.assign(Object.assign({}, HelixBaseState), { intent: Annotation(), telemetry: Annotation({
        reducer: (a, b) => (Object.assign(Object.assign({}, a), b)),
        default: () => ({ startTime: Date.now() }),
    }) }));
// --- NODE FUNCTIONS ---
async function classifyKPIIntent(state) {
    logger.info(`[KPIGraph] Classifying intent using LangChain...`);
    const lastMessage = state.messages[state.messages.length - 1];
    const userPrompt = (lastMessage === null || lastMessage === void 0 ? void 0 : lastMessage.content) || "";
    const model = getLangChainModel('fast');
    if (!model)
        throw new Error("LangChain model initialization failed");
    const structuredModel = model.withStructuredOutput(z.object({
        intent: z.enum(['query', 'forecast', 'alert', 'unknown'])
    }));
    const result = await structuredModel.invoke([
        new SystemMessage("You are the Helix KPI Router. Classify intent."),
        new HumanMessage(String(userPrompt))
    ]);
    return {
        intent: result.intent,
        messages: [new AIMessage({ content: `Routing to: ${result.intent}` })]
    };
}
async function dispatchKPITasks(state) {
    logger.info(`[KPIGraph] Dispatching analytics for: ${state.intent}`);
    const results = {};
    const lastHumanMessage = state.messages.slice().reverse().find(m => m._getType() === 'human' || m.type === 'human');
    const requestText = String((lastHumanMessage === null || lastHumanMessage === void 0 ? void 0 : lastHumanMessage.content) || "");
    try {
        if (state.intent === 'query') {
            const res = await calculatorAgent.generateText(requestText);
            results.calculator = res.state;
        }
        else if (state.intent === 'forecast') {
            const res = await forecasterAgent.generateText(requestText);
            results.forecaster = res.state;
        }
        else if (state.intent === 'alert') {
            const res = await alerterAgent.generateText(requestText);
            results.alerter = res.state;
        }
    }
    catch (error) {
        logger.error(`[KPIGraph] Dispatch error: ${error}`);
    }
    return { results };
}
async function synthesis(state) {
    logger.info(`[KPIGraph] Synthesizing analytical report...`);
    const model = getLangChainModel('default');
    if (!model)
        throw new Error("LangChain model initialization failed");
    const response = await model.invoke([
        new SystemMessage("You are an expert Helix KPI Analyst. Provide a summary of the collected data."),
        new HumanMessage(`Data: ${JSON.stringify(state.results)}`)
    ]);
    return {
        messages: [response],
        telemetry: Object.assign(Object.assign({}, state.telemetry), { endTime: Date.now() })
    };
}
// --- GRAPH COMPILATION ---
const workflow = new StateGraph(KPIGraphState)
    .addNode("classifyKPI", classifyKPIIntent)
    .addNode("dispatch", dispatchKPITasks)
    .addNode("synthesis", synthesis)
    .addEdge(START, "classifyKPI")
    .addEdge("classifyKPI", "dispatch")
    .addEdge("dispatch", "synthesis")
    .addEdge("synthesis", END);
const checkpointer = new MemorySaver();
export const kpiGraph = workflow.compile({ checkpointer });
export async function runKPIGraph(message, threadId = "default-kpi") {
    const input = {
        messages: [new HumanMessage(message)],
        requestId: crypto.randomUUID(),
        intent: 'unknown',
        results: {}, // From HelixBaseState
        auditTrail: [],
        telemetry: { startTime: Date.now() }
    };
    const result = await kpiGraph.invoke(input, { configurable: { thread_id: threadId } });
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "KPI_GRAPH_EXECUTION",
        decisions: Object.keys(result.results),
        status: "COMPLETED",
        timing: result.telemetry.endTime - result.telemetry.startTime,
        metadata: { threadId }
    });
    return result;
}
//# sourceMappingURL=kpi-graph.js.map