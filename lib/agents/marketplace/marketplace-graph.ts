import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { 
    defaultModel, 
    fastModel, 
    instrumentedGenerateText,
    logger 
} from "@/lib/agents/voltagent-config";
import { marketplaceTools } from "./marketplace-tools";

/**
 * Marketplace Center Graph State
 */
export const MarketplaceStateAnnotation = Annotation.Root({
    query: Annotation<string>(),
    toolName: Annotation<string>(),
    shouldCall: Annotation<boolean>(),
    toolResults: Annotation<any>(),
    finalResponse: Annotation<{
        intent: string;
        fulfillment: string;
    } | null>(),
});

export type MarketplaceState = typeof MarketplaceStateAnnotation.State;

/**
 * Node 1: Router
 */
async function routerNode(state: MarketplaceState) {
    logger.info(`[MARKET-GRAPH] Selecting tool for: ${state.query}`);
    const toolsList = marketplaceTools.map(t => `- ${t.name}`).join('\n');
    
    const result = await instrumentedGenerateText({
        model: fastModel,
        prompt: `Marketplace Request: "${state.query}". 
        Available tools:
        ${toolsList}
        
        Specify exactly one tool name from the list, or "NONE" if you can answer directly.`,
        taskName: 'market-routing'
    });
    
    const selection = (result as any).text.trim();
    const tool = marketplaceTools.find(t => selection.includes(t.name));
    
    return { 
        toolName: tool ? tool.name : 'none',
        shouldCall: !!tool
    };
}

/**
 * Node 2: Tool Executor
 */
async function executorNode(state: MarketplaceState) {
    if (!state.shouldCall) return { toolResults: null };
    
    const tool = marketplaceTools.find(t => t.name === state.toolName);
    if (!tool) return { toolResults: null };
    
    logger.info(`[MARKET-GRAPH] Executing tool: ${tool.name}`);
    const results = await tool.execute({ query: state.query });
    
    return { toolResults: results };
}

/**
 * Node 3: Synthesizer
 */
async function synthesizerNode(state: MarketplaceState) {
    logger.info(`[MARKET-GRAPH] Synthesizing fulfillment...`);
    
    const result = await instrumentedGenerateText({
        model: defaultModel,
        prompt: `Marketplace Query: ${state.query}\nRetrieved Data: ${JSON.stringify(state.toolResults)}\n\nAct as the Marketplace Concierge and provide a final fulfillment summary.`,
        taskName: 'market-synthesis'
    });

    return {
        finalResponse: {
            intent: state.toolName,
            fulfillment: (result as any).text
        }
    };
}

/**
 * Marketplace Center LangGraph Definition
 */
const workflow = new StateGraph(MarketplaceStateAnnotation)
    .addNode("router", routerNode)
    .addNode("executor", executorNode)
    .addNode("synthesizer", synthesizerNode)
    
    .addEdge("__start__", "router")
    .addEdge("router", "executor")
    .addEdge("executor", "synthesizer")
    .addEdge("synthesizer", END);

export const marketplaceGraph = workflow.compile();
