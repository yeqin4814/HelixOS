import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { 
    fastModel, 
    reasoningModel, 
    instrumentedGenerateText,
    logger 
} from "@/lib/agents/voltagent-config";
import { auditAgentAction } from "@/lib/agents/semantic/tools";

/**
 * Deep Analysis Graph State
 */
export const DeepAnalysisStateAnnotation = Annotation.Root({
    query: Annotation<string>(),
    assets: Annotation<string[]>(),
    complianceAnalysis: Annotation<string>(),
    roiProjection: Annotation<string>(),
    finalResponse: Annotation<{
        status: string;
        summary: string;
        compliance: string;
        roi: string;
    } | null>(),
});

export type DeepAnalysisState = typeof DeepAnalysisStateAnnotation.State;

/**
 * Node 1: Compliance Check (Parallelizable)
 */
async function complianceNode(state: DeepAnalysisState) {
    logger.info(`[DEEP-GRAPH] Running compliance check...`);
    
    const result = await instrumentedGenerateText({
        model: reasoningModel,
        prompt: `Analyze compliance for assets [${state.assets.join(', ')}] in context of HIPAA, GDPR, and FDA 21 CFR Part 11 for query: ${state.query}`,
        taskName: 'compliance-check'
    });

    return {
        complianceAnalysis: (result as any).text
    };
}

/**
 * Node 2: ROI Projection (Parallelizable)
 */
async function roiNode(state: DeepAnalysisState) {
    logger.info(`[DEEP-GRAPH] Projecting ROI...`);
    
    const result = await instrumentedGenerateText({
        model: fastModel,
        prompt: `Project ROI and research impact for assets [${state.assets.join(', ')}] for query: ${state.query}`,
        taskName: 'roi-projection'
    });

    return {
        roiProjection: (result as any).text
    };
}

/**
 * Node 3: Synthesis & Audit
 */
async function synthesizerNode(state: DeepAnalysisState) {
    logger.info(`[DEEP-GRAPH] Finalizing synthesis and audit...`);
    
    // Perform immutable audit
    await auditAgentAction.execute({
        agentId: 'Blackwell-Deep-Analysis-Graph',
        action: 'DEEP_ANALYSIS_COMPLETE',
        evidence: JSON.stringify({ 
            compliance: state.complianceAnalysis, 
            roi: state.roiProjection 
        })
    }, {} as any);

    return {
        finalResponse: {
            status: 'AUTHORIZED',
            summary: `Compliance optimized. ROI projection: ${state.roiProjection.substring(0, 100)}...`,
            compliance: state.complianceAnalysis,
            roi: state.roiProjection
        }
    };
}

/**
 * Deep Analysis LangGraph Definition
 */
const workflow = new StateGraph(DeepAnalysisStateAnnotation)
    .addNode("compliance", complianceNode)
    .addNode("roi", roiNode)
    .addNode("synthesizer", synthesizerNode)
    
    .addEdge("__start__", "compliance")
    .addEdge("__start__", "roi")
    .addEdge("compliance", "synthesizer")
    .addEdge("roi", "synthesizer")
    .addEdge("synthesizer", END);

export const deepAnalysisGraph = workflow.compile();
