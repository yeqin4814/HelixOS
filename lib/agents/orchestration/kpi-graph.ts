import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { calculatorAgent, forecasterAgent, alerterAgent } from '../kpi/sub-agents';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
import crypto from 'crypto';

/**
 * KPIGraphState (Hardened v3 - LangChain)
 */
export const KPIGraphState = Annotation.Root({
    ...HelixBaseState,
    intent: Annotation<'query' | 'forecast' | 'alert' | 'unknown'>(),
    telemetry: Annotation<Record<string, any>>({
        reducer: (a, b) => ({ ...a, ...b }),
        default: () => ({ startTime: Date.now() }),
    }),
});

export type KPIGraphType = typeof KPIGraphState.State;

// --- NODE FUNCTIONS ---

async function classifyKPIIntent(state: KPIGraphType) {
    logger.info(`[KPIGraph] Classifying intent using LangChain...`);
    
    const lastMessage = state.messages[state.messages.length - 1];
    const userPrompt = lastMessage?.content || "";

    const model = getLangChainModel('fast');
    if (!model) throw new Error("LangChain model initialization failed");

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

async function dispatchKPITasks(state: KPIGraphType) {
    logger.info(`[KPIGraph] Dispatching analytics for: ${state.intent}`);
    const results: Record<string, any> = {};
    
    const lastHumanMessage = state.messages.slice().reverse().find(m => 
        m._getType() === 'human' || (m as any).type === 'human'
    );
    const requestText = String(lastHumanMessage?.content || "");

    try {
        if (state.intent === 'query') {
            const res = await (calculatorAgent as any).generateText(requestText);
            results.calculator = res.state;
        } else if (state.intent === 'forecast') {
            const res = await (forecasterAgent as any).generateText(requestText);
            results.forecaster = res.state;
        } else if (state.intent === 'alert') {
            const res = await (alerterAgent as any).generateText(requestText);
            results.alerter = res.state;
        }
    } catch (error) {
        logger.error(`[KPIGraph] Dispatch error: ${error}`);
    }

    return { results };
}

async function synthesis(state: KPIGraphType) {
    logger.info(`[KPIGraph] Synthesizing analytical report...`);
    
    const model = getLangChainModel('default');
    if (!model) throw new Error("LangChain model initialization failed");

    const response = await model.invoke([
        new SystemMessage("You are an expert Helix KPI Analyst. Provide a summary of the collected data."),
        new HumanMessage(`Data: ${JSON.stringify(state.results)}`)
    ]);

    return { 
        messages: [response],
        telemetry: { ...state.telemetry, endTime: Date.now() }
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

export async function runKPIGraph(message: string, threadId: string = "default-kpi") {
    const input = {
        messages: [new HumanMessage(message)],
        requestId: crypto.randomUUID(),
        intent: 'unknown' as const,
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
    } as any);

    return result;
}

