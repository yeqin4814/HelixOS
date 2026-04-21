import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { 
    defaultModel, 
    fastModel, 
    instrumentedGenerateText,
    logger 
} from "@/lib/agents/voltagent-config";

/**
 * Policy Center Graph State
 */
export const PolicyStateAnnotation = Annotation.Root({
    query: Annotation<string>(),
    intent: Annotation<'access' | 'quality' | 'registry' | 'insights' | 'trust' | 'unknown'>(),
    results: Annotation<any>(),
    finalResponse: Annotation<{
        brief: string;
        intent: string;
        results: any;
    } | null>(),
});

export type PolicyState = typeof PolicyStateAnnotation.State;

/**
 * Node 1: Router
 */
async function routerNode(state: PolicyState) {
    logger.info(`[POLICY-GRAPH] Routing policy query: ${state.query}`);
    
    const result = await instrumentedGenerateText({
        model: fastModel,
        prompt: `Policy Request: "${state.query}". Classify intent: access, quality, registry, insights, trust, or unknown.`,
        taskName: 'policy-routing',
        output: 'object',
        schema: z.object({
            intent: z.enum(['access', 'quality', 'registry', 'insights', 'trust', 'unknown'])
        })
    });

    return {
        intent: (result as any).object.intent
    };
}

/**
 * Node 2: Executor
 */
async function executorNode(state: PolicyState) {
    const intent = state.intent;
    const results: any = { status: 'analyzing', intent };
    
    if (intent === 'access') {
        results.governance = 'Delegated to Access Governance';
    } else if (intent === 'quality') {
        results.governance = 'Delegated to Quality Compliance';
    } else {
        results.governance = 'Policy enforcement initiated.';
    }
    
    return { results };
}

/**
 * Node 3: Synthesizer
 */
async function synthesizerNode(state: PolicyState) {
    logger.info(`[POLICY-GRAPH] Synthesizing policy response...`);
    
    const result = await instrumentedGenerateText({
        model: defaultModel,
        prompt: `Policy Intent: ${state.intent}\nResults: ${JSON.stringify(state.results)}\n\nProvide the final policy synthesis.`,
        taskName: 'policy-synthesis'
    });

    return {
        finalResponse: {
            brief: (result as any).text,
            intent: state.intent,
            results: state.results
        }
    };
}

/**
 * Policy Center LangGraph Definition
 */
const workflow = new StateGraph(PolicyStateAnnotation)
    .addNode("router", routerNode)
    .addNode("executor", executorNode)
    .addNode("synthesizer", synthesizerNode)
    
    .addEdge("__start__", "router")
    .addEdge("router", "executor")
    .addEdge("executor", "synthesizer")
    .addEdge("synthesizer", END);

export const policyGraph = workflow.compile();
