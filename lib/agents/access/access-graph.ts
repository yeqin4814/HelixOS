import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { 
    defaultModel, 
    fastModel, 
    instrumentedGenerateText,
    logger 
} from "@/lib/agents/voltagent-config";

/**
 * Access Center Graph State
 */
export const AccessStateAnnotation = Annotation.Root({
    query: Annotation<string>(),
    intent: Annotation<'identity' | 'role' | 'oncology' | 'unknown'>(),
    granted: Annotation<boolean>(),
    reason: Annotation<string>(),
    scope: Annotation<string[]>(),
    finalResponse: Annotation<{
        intent: string;
        granted: boolean;
        reason: string;
    } | null>(),
});

export type AccessState = typeof AccessStateAnnotation.State;

/**
 * Node 1: Router
 */
async function routerNode(state: AccessState) {
    logger.info(`[ACCESS-GRAPH] Routing access query: ${state.query}`);
    
    const result = await instrumentedGenerateText({
        model: fastModel,
        prompt: `Access Request: "${state.query}". Classify intent: identity (user check), role (permission check), oncology (special clinical access), or unknown.`,
        taskName: 'access-routing',
        output: 'object',
        schema: z.object({
            intent: z.enum(['identity', 'role', 'oncology', 'unknown'])
        })
    });

    return {
        intent: (result as any).object.intent
    };
}

/**
 * Node 2: Fulfiller
 */
async function fulfillerNode(state: AccessState) {
    logger.info(`[ACCESS-GRAPH] Evaluating fulfillment for intent: ${state.intent}`);
    
    const result = await instrumentedGenerateText({
        model: defaultModel,
        prompt: `You are the Helix Blackwell Access Controller. 
        Evaluate access for intent: ${state.intent}. 
        Source Request: ${state.query}`,
        taskName: 'access-fulfillment',
        output: 'object',
        schema: z.object({
            granted: z.boolean(),
            reason: z.string(),
            scope: z.array(z.string())
        })
    });

    const data = (result as any).object;
    
    return {
        granted: data.granted,
        reason: data.reason,
        scope: data.scope,
        finalResponse: {
            intent: state.intent,
            granted: data.granted,
            reason: data.reason
        }
    };
}

/**
 * Access Center LangGraph Definition
 */
const workflow = new StateGraph(AccessStateAnnotation)
    .addNode("router", routerNode)
    .addNode("fulfiller", fulfillerNode)
    
    .addEdge("__start__", "router")
    .addEdge("router", "fulfiller")
    .addEdge("fulfiller", END);

export const accessGraph = workflow.compile();
