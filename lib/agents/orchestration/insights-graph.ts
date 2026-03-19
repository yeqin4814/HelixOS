import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
import crypto from 'crypto';

/**
 * Insights State (Hardened v3 - LangChain)
 */
export const InsightsGraphState = Annotation.Root({
    ...HelixBaseState,
    intent: Annotation<'concierge' | 'simulator' | 'artist' | 'storyteller' | 'unknown'>(),
});

export type InsightsGraphType = typeof InsightsGraphState.State;

// --- NODE FUNCTIONS ---

async function routeNode(state: InsightsGraphType) {
    logger.info(`[INSIGHTS-GRAPH] Routing AI Insights request...`);
    
    const lastMessage = state.messages[state.messages.length - 1];
    const userPrompt = lastMessage?.content || "";

    const model = getLangChainModel('fast');
    if (!model) throw new Error("LangChain model initialization failed");

    const structuredModel = model.withStructuredOutput(z.object({
        intent: z.enum(['concierge', 'simulator', 'artist', 'storyteller', 'unknown'])
    }));

    const result = await structuredModel.invoke([
        new SystemMessage("You are the Helix Strategic Insights Router. Classify intent."),
        new HumanMessage(String(userPrompt))
    ]);

    return { 
        intent: result.intent,
        messages: [new AIMessage({ content: `Concierge: Let me explore those ${result.intent} insights for you.` })]
    };
}

async function executeNode(state: InsightsGraphType) {
    logger.info(`[INSIGHTS-GRAPH] Executing for ${state.intent}`);
    
    const model = getLangChainModel('default');
    if (!model) throw new Error("LangChain model initialization failed");

    const response = await model.invoke([
        new SystemMessage(`You are the Helix Strategic ${state.intent || "Concierge"}. Provide deep insights and strategic analysis.`),
        new HumanMessage(`Analyze this: ${state.messages[0]?.content}`)
    ]);

    return {
        results: { insights: response.content },
        finalResponse: String(response.content),
        messages: [response]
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

export async function runInsightsGraph(message: string, threadId: string = "default-insights") {
    const input = {
        messages: [new HumanMessage(message)],
        requestId: crypto.randomUUID(),
        intent: 'unknown' as const,
        results: {}, // From HelixBaseState
        auditTrail: [],
        finalResponse: ""
    } as any;


    const result = await insightsGraph.invoke(input, { configurable: { thread_id: threadId } });
    
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "INSIGHTS_GRAPH_EXECUTION",
        decisions: [result.intent],
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId }
    } as any);

    return result;
}

