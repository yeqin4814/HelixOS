import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { 
    defaultModel, 
    reasoningModel, 
    fastModel,
    instrumentedGenerateText,
    logger 
} from "@/lib/agents/voltagent-config";
import { tteFrameworkTool, scenarioTool } from "@/lib/agents/evidence-agents";

/**
 * Evidence Orchestration Graph State
 */
export const EvidenceStateAnnotation = Annotation.Root({
    query: Annotation<string>(),
    intent: Annotation<'design' | 'analytics' | 'reporting' | 'scoring' | 'unknown'>(),
    results: Annotation<any>(),
    finalResponse: Annotation<{
        intent: string;
        results: any;
        response: string;
    } | null>(),
});

export type EvidenceState = typeof EvidenceStateAnnotation.State;

/**
 * Node 1: Classifier
 */
async function classifierNode(state: EvidenceState) {
    logger.info(`[EVIDENCE-GRAPH] Classifying intent: ${state.query}`);
    
    const result = await instrumentedGenerateText({
        model: fastModel,
        prompt: `Evidence Request: "${state.query}". Classify intent: design, analytics, reporting, scoring, or unknown.`,
        taskName: 'evidence-classification',
        output: 'object',
        schema: z.object({
            intent: z.enum(['design', 'analytics', 'reporting', 'scoring', 'unknown'])
        })
    });

    return {
        intent: (result as any).object.intent
    };
}

/**
 * Node 2: Dispatcher
 */
async function dispatcherNode(state: EvidenceState) {
    logger.info(`[EVIDENCE-GRAPH] Dispatching for intent: ${state.intent}`);
    let results: any = {};
    if (state.intent === 'design') {
        const [tte, scenarios] = await Promise.all([
            (tteFrameworkTool as any).execute({ concept: state.query }),
            (scenarioTool as any).execute({ concept: state.query })
        ]);
        results = { design: { tte, scenarios } };
    } else {
        results = { general: "Operation initiated." };
    }
    return { results };
}

/**
 * Node 3: Synthesizer
 */
async function synthesizerNode(state: EvidenceState) {
    logger.info(`[EVIDENCE-GRAPH] Synthesizing evidence response...`);
    
    const result = await instrumentedGenerateText({
        model: reasoningModel,
        prompt: `You are the Enterprise Evidence Analyst. 
        Request: ${state.query}
        Results: ${JSON.stringify(state.results)}
        Synthesize the final analytical response.`,
        taskName: 'evidence-synthesis'
    });

    return {
        finalResponse: {
            intent: state.intent,
            results: state.results,
            response: (result as any).text
        }
    };
}

/**
 * Evidence Orchestration LangGraph Definition
 */
const workflow = new StateGraph(EvidenceStateAnnotation)
    .addNode("classifier", classifierNode)
    .addNode("dispatcher", dispatcherNode)
    .addNode("synthesizer", synthesizerNode)
    
    .addEdge("__start__", "classifier")
    .addEdge("classifier", "dispatcher")
    .addEdge("dispatcher", "synthesizer")
    .addEdge("synthesizer", END);

export const evidenceGraph = workflow.compile();
