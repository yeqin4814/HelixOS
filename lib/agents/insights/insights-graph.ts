import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { 
    defaultModel, 
    fastModel, 
    instrumentedGenerateText,
    logger 
} from "@/lib/agents/voltagent-config";

/**
 * Insights Center Graph State
 */
export const InsightsStateAnnotation = Annotation.Root({
    query: Annotation<string>(),
    intent: Annotation<'concierge' | 'simulator' | 'artist' | 'storyteller' | 'unknown'>(),
    narrative: Annotation<string>(),
    finalResponse: Annotation<{
        intent: string;
        narrative: string;
    } | null>(),
});

export type InsightsState = typeof InsightsStateAnnotation.State;

/**
 * Node 1: Router
 */
async function routerNode(state: InsightsState) {
    logger.info(`[INSIGHTS-GRAPH] Routing insights query: ${state.query}`);
    
    const result = await instrumentedGenerateText({
        model: fastModel,
        prompt: `Insights Request: "${state.query}". Classify intent: concierge, simulator (what-if), artist (creative), storyteller (narrative), or unknown.`,
        taskName: 'insights-routing',
        output: 'object',
        schema: z.object({
            intent: z.enum(['concierge', 'simulator', 'artist', 'storyteller', 'unknown'])
        })
    });

    return {
        intent: (result as any).object.intent
    };
}

/**
 * Node 2: Generator
 */
async function generatorNode(state: InsightsState) {
    logger.info(`[INSIGHTS-GRAPH] Generating narrative for intent: ${state.intent}`);
    
    const result = await instrumentedGenerateText({
        model: defaultModel,
        prompt: `Context: Blackwell Platform Insights\nIntent: ${state.intent}\nQuery: ${state.query}\n\nDeliver a high-fidelity strategic insight narrative.`,
        taskName: 'insights-generation'
    });

    return {
        narrative: (result as any).text,
        finalResponse: {
            intent: state.intent,
            narrative: (result as any).text
        }
    };
}

/**
 * Insights Center LangGraph Definition
 */
const workflow = new StateGraph(InsightsStateAnnotation)
    .addNode("router", routerNode)
    .addNode("generator", generatorNode)
    
    .addEdge("__start__", "router")
    .addEdge("router", "generator")
    .addEdge("generator", END);

export const insightsGraph = workflow.compile();
