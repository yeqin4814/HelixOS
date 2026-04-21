import { AbstractOrchestrator } from "./abstract-orchestrator";
import { GraphOrchestrator } from "./graph-orchestrator";
import { AgentRunContext } from "../agent-middleware";
import { deepAnalysisGraph, type DeepAnalysisState } from "./deep-analysis-graph";

/**
 * DeepAnalysisOrchestrator (formerly MastraOrchestrator)
 * 
 * Migrated from Mastra to LangGraph.
 * Provides production-grade deep reasoning for policy and ROI analysis.
 */
export class DeepAnalysisOrchestrator extends GraphOrchestrator<DeepAnalysisState, any> {
    protected readonly agentId = 'Deep-Analysis-Orchestrator';
    public readonly agentName = 'Deep-Analysis-Orchestrator';
    public readonly role = 'Deep Reasoning & Policy Execution';

    constructor() {
        super(deepAnalysisGraph);
    }

    protected mapContextToState(ctx: AgentRunContext): DeepAnalysisState {
        return {
            query: ctx.request || 'Deep Analysis Request',
            assets: (ctx as any).assets || [],
            complianceAnalysis: '',
            roiProjection: '',
            finalResponse: null
        };
    }

    protected mapStateToResult(state: DeepAnalysisState, ctx: AgentRunContext): any {
        return state.finalResponse || { error: "Deep analysis failed to synthesize results." };
    }

    protected handleError(error: any, ctx: AgentRunContext): any {
        console.error(`[DeepAnalysisOrchestrator] FAILURE: ${error}`);
        return { status: 'ERROR', message: error.message };
    }
}

// Singleton for registry (Exported as mastraOrchestrator for backward compatibility)
export const mastraOrchestrator = new DeepAnalysisOrchestrator();

// New semantic export
export const deepAnalysisOrchestrator = mastraOrchestrator;
