import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { crawlerAgent, indexerAgent, semanticistAgent } from '../search/sub-agents';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
import crypto from 'crypto';

/**
 * Search State (Hardened v3 - LangChain)
 */
export const SearchGraphState = Annotation.Root({
    ...HelixBaseState,
    intent: Annotation<'discovery' | 'recommendation' | 'performance' | 'unknown'>(),
});

export type SearchGraphType = typeof SearchGraphState.State;

// --- NODE FUNCTIONS ---

async function routeNode(state: SearchGraphType) {
    logger.info(`[SEARCH-GRAPH] Routing using LangChain...`);
    
    const lastMessage = state.messages[state.messages.length - 1];
    const userPrompt = lastMessage?.content || "";

    const model = getLangChainModel('fast');
    if (!model) throw new Error("LangChain model initialization failed");

    const structuredModel = model.withStructuredOutput(z.object({
        intent: z.enum(['discovery', 'recommendation', 'performance', 'unknown'])
    }));

    const result = await structuredModel.invoke([
        new SystemMessage("You are the Helix OS Search Router. Classify intent."),
        new HumanMessage(String(userPrompt))
    ]);

    return { 
        intent: result.intent,
        messages: [new AIMessage({ content: `Routing to: ${result.intent}` })]
    };
}

async function dispatchNode(state: SearchGraphType) {
    console.log(`[DEBUG] Dispatching: ${state.intent} with ${state.messages.length} messages`);
    const results: Record<string, any> = {};


    
    // Using a more robust check than instanceof for cross-bundle compatibility
    const lastHumanMessage = state.messages.slice().reverse().find(m => 
        m._getType() === 'human' || (m as any).type === 'human'
    );
    const requestText = String(lastHumanMessage?.content || "");

    try {
        if (state.intent === 'discovery') {

            const res = await (crawlerAgent as any).generateText(requestText);
            results.crawler = res.state;
        } else if (state.intent === 'recommendation') {
            const res = await (semanticistAgent as any).generateText(requestText);
            results.semanticist = res.state;
        } else if (state.intent === 'performance') {
            const res = await (indexerAgent as any).generateText(requestText);
            results.indexer = res.state;
        }
    } catch (e) {
        results.error = `Dispatch failed: ${e}`;
    }

    return { results };
}

async function synthesizeNode(state: SearchGraphType) {
    const model = getLangChainModel('default');
    if (!model) throw new Error("LangChain model initialization failed");

    const response = await model.invoke([
        new SystemMessage("You are the Helix OS Search Supervisor."),
        new HumanMessage(`Synthesize insights for: ${JSON.stringify(state.results)}`)
    ]);

    return { 
        finalResponse: String(response.content),
        messages: [response]
    };
}

// --- GRAPH COMPILATION ---

const workflow = new StateGraph(SearchGraphState)
    .addNode("router", routeNode)
    .addNode("dispatch", dispatchNode)
    .addNode("synthesize", synthesizeNode)
    .addEdge(START, "router")
    .addEdge("router", "dispatch")
    .addEdge("dispatch", "synthesize")
    .addEdge("synthesize", END);

const checkpointer = new MemorySaver();
export const searchGraph = workflow.compile({ checkpointer });

export async function runSearchGraph(message: string, threadId: string = "default-search") {
    const input = {
        messages: [new HumanMessage(message)],
        requestId: crypto.randomUUID(),
        intent: 'unknown' as const,
        results: {},
        auditTrail: []
    };

    const result = await searchGraph.invoke(input, { configurable: { thread_id: threadId } });
    
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "SEARCH_GRAPH_EXECUTION",
        decisions: Object.keys(result.results).map(k => `${k}: ${JSON.stringify(result.results[k])}`),
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId }
    } as any);

    return result;
}

