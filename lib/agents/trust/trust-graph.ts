import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { 
    defaultModel, 
    fastModel, 
    instrumentedGenerateText,
    logger 
} from "@/lib/agents/voltagent-config";

/**
 * Trust Center Graph State
 */
export const TrustStateAnnotation = Annotation.Root({
    query: Annotation<string>(),
    intent: Annotation<'compliance' | 'risk' | 'governance' | 'unknown'>(),
    assessment: Annotation<{
        trustScore: number;
        verdict: string;
        flags: string[];
    } | null>(),
});

export type TrustState = typeof TrustStateAnnotation.State;

/**
 * Node 1: Router
 */
async function routerNode(state: TrustState) {
    logger.info(`[TRUST-GRAPH] Routing trust request: ${state.query.substring(0, 50)}...`);
    
    const result = await instrumentedGenerateText({
        model: fastModel,
        prompt: `Trust Request: "${state.query}". Classify intent: compliance, risk, governance, or unknown.`,
        taskName: 'trust-routing',
        output: 'object',
        schema: z.object({
            intent: z.enum(['compliance', 'risk', 'governance', 'unknown'])
        })
    });

    return {
        intent: (result as any).object.intent
    };
}

/**
 * Node 2: Assessor
 */
async function assessorNode(state: TrustState) {
    logger.info(`[TRUST-GRAPH] Running trust assessment for intent: ${state.intent}`);
    
    const result = await instrumentedGenerateText({
        model: defaultModel,
        prompt: `You are the Helix Blackwell Trust Advisor. 
        Evaluate trust for intent: ${state.intent}. 
        Metadata: ${state.query}`,
        taskName: 'trust-assessment',
        output: 'object',
        schema: z.object({
            trustScore: z.number().min(0).max(100),
            verdict: z.string(),
            flags: z.array(z.string())
        })
    });

    return {
        assessment: (result as any).object
    };
}

/**
 * Trust Center LangGraph Definition
 */
const workflow = new StateGraph(TrustStateAnnotation)
    .addNode("router", routerNode)
    .addNode("assessor", assessorNode)
    
    .addEdge("__start__", "router")
    .addEdge("router", "assessor")
    .addEdge("assessor", END);

export const trustGraph = workflow.compile();
