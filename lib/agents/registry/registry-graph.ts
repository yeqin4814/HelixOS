import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { 
    defaultModel, 
    fastModel, 
    instrumentedGenerateText,
    logger 
} from "@/lib/agents/voltagent-config";

/**
 * Registry Center Graph State
 */
export const RegistryStateAnnotation = Annotation.Root({
    query: Annotation<string>(),
    intent: Annotation<'search' | 'benchmark' | 'certification' | 'unknown'>(),
    results: Annotation<any>(),
    finalResponse: Annotation<{
        intent: string;
        results: any;
        brief: string;
    } | null>(),
});

export type RegistryState = typeof RegistryStateAnnotation.State;

/**
 * Node 1: Router
 */
async function routerNode(state: RegistryState) {
    logger.info(`[REGISTRY-GRAPH] Routing registry query: ${state.query}`);
    
    const result = await instrumentedGenerateText({
        model: fastModel,
        prompt: `Registry Request: "${state.query}". Classify intent: search (finding models), benchmark (performance test), certification (compliance check), or unknown.`,
        taskName: 'registry-routing',
        output: 'object',
        schema: z.object({
            intent: z.enum(['search', 'benchmark', 'certification', 'unknown'])
        })
    });

    return {
        intent: (result as any).object.intent
    };
}

/**
 * Node 2: Executor
 */
async function executorNode(state: RegistryState) {
    logger.info(`[REGISTRY-GRAPH] Executing for intent: ${state.intent}`);
    return { 
        results: {
            status: "Operation successful",
            intent: state.intent,
            count: 4,
            models: ['gemma-4', 'qwen-3.5', 'llama-3-8b', 'mistral-large']
        }
    };
}

/**
 * Node 3: Synthesizer
 */
async function synthesizerNode(state: RegistryState) {
    logger.info(`[REGISTRY-GRAPH] Synthesizing registry response...`);
    
    const result = await instrumentedGenerateText({
        model: defaultModel,
        prompt: `Registry Query: ${state.query}\nResults: ${JSON.stringify(state.results)}\n\nProvide a concise registry insight.`,
        taskName: 'registry-synthesis'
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
 * Registry Center LangGraph Definition
 */
const workflow = new StateGraph(RegistryStateAnnotation)
    .addNode("router", routerNode)
    .addNode("executor", executorNode)
    .addNode("synthesizer", synthesizerNode)
    
    .addEdge("__start__", "router")
    .addEdge("router", "executor")
    .addEdge("executor", "synthesizer")
    .addEdge("synthesizer", END);

export const registryGraph = workflow.compile();
