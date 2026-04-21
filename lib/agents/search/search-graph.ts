import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { 
    defaultModel, 
    fastModel, 
    instrumentedGenerateText,
    logger 
} from "@/lib/agents/voltagent-config";
import { crawlerAgent, indexerAgent, semanticistAgent } from "./sub-agents";

/**
 * Search Center Graph State
 */
export const SearchStateAnnotation = Annotation.Root({
    query: Annotation<string>(),
    intent: Annotation<'discovery' | 'recommendation' | 'performance' | 'unknown'>(),
    results: Annotation<any>(),
    finalResponse: Annotation<{
        intent: string;
        results: any;
        brief: string;
    } | null>(),
});

export type SearchState = typeof SearchStateAnnotation.State;

/**
 * Node 1: Router
 */
async function routerNode(state: SearchState) {
    logger.info(`[SEARCH-GRAPH] Routing search query: ${state.query}`);
    
    const result = await instrumentedGenerateText({
        model: fastModel,
        prompt: `Query: "${state.query}". Classify search intent: discovery (finding new data), recommendation (finding related items), performance (indexing/speed), or unknown.`,
        taskName: 'search-routing',
        output: 'object',
        schema: z.object({
            intent: z.enum(['discovery', 'recommendation', 'performance', 'unknown'])
        })
    });

    return {
        intent: (result as any).object.intent
    };
}

/**
 * Node 2: Dispatcher
 */
async function dispatcherNode(state: SearchState) {
    logger.info(`[SEARCH-GRAPH] Dispatching search for intent: ${state.intent}`);
    let results: any = {};
    
    try {
        if (state.intent === 'discovery') {
            const res = await (crawlerAgent as any).generateText(state.query);
            results = { crawler: res.state };
        } else if (state.intent === 'recommendation') {
            const res = await (semanticistAgent as any).generateText(state.query);
            results = { semanticist: res.state };
        } else if (state.intent === 'performance') {
            const res = await (indexerAgent as any).generateText(state.query);
            results = { indexer: res.state };
        }
    } catch (e) {
        results = { error: `Dispatch failed: ${e}` };
    }
    
    return { results };
}

/**
 * Node 3: Synthesizer
 */
async function synthesizerNode(state: SearchState) {
    logger.info(`[SEARCH-GRAPH] Synthesizing search response...`);
    
    const result = await instrumentedGenerateText({
        model: defaultModel,
        prompt: `Search Query: ${state.query}\nResults: ${JSON.stringify(state.results)}\n\nProvide a concise search insight.`,
        taskName: 'search-synthesis'
    });

    return {
        finalResponse: {
            intent: state.intent,
            results: state.results,
            brief: (result as any).text
        }
    };
}

/**
 * Search Center LangGraph Definition
 */
const workflow = new StateGraph(SearchStateAnnotation)
    .addNode("router", routerNode)
    .addNode("dispatcher", dispatcherNode)
    .addNode("synthesizer", synthesizerNode)
    
    .addEdge("__start__", "router")
    .addEdge("router", "dispatcher")
    .addEdge("dispatcher", "synthesizer")
    .addEdge("synthesizer", END);

export const searchGraph = workflow.compile();
