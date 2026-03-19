import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { type TrustReport } from '../trust-broker';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
import crypto from 'crypto';

/**
 * Trust State (Hardened v3 - LangChain)
 */
export const TrustGraphState = Annotation.Root({
    ...HelixBaseState,
    models: Annotation<any[]>({
        reducer: (a, b) => b,
        default: () => [],
    }),
    status: Annotation<'processing' | 'completed' | 'failed'>(),
});

export type TrustGraphType = typeof TrustGraphState.State;

// --- NODE FUNCTIONS ---

async function calculateNode(state: TrustGraphType) {
    logger.info(`[TRUST-GRAPH] Calculating aggregate trust for ${state.models.length} models`);

    const totalModels = state.models.length;
    const compliantCount = state.models.filter(m => m.complianceStatus === "Compliant").length;
    const nonCompliantCount = state.models.filter(m => m.complianceStatus === "Non-Compliant").length;
    const activeRisks = state.models.filter(m => m.riskLevel === "High").length;
    const aggregateScore = totalModels > 0 ? Math.round((compliantCount / totalModels) * 100) : 100;

    const results: TrustReport = {
        aggregateScore,
        compliantCount,
        nonCompliantCount,
        activeRisks,
        summary: "", 
        topComplianceGaps: [],
        agentRecommendation: ""
    };

    return { results };
}

async function synthesizeNode(state: TrustGraphType) {
    logger.info(`[TRUST-GRAPH] Synthesizing trust report using LangChain...`);
    
    const model = getLangChainModel('default');
    if (!model) throw new Error("LangChain model initialization failed");

    const structuredModel = model.withStructuredOutput(z.object({
        summary: z.string(),
        topComplianceGaps: z.array(z.object({ area: z.string(), gap: z.string() })),
        agentRecommendation: z.string()
    }));

    const response = await structuredModel.invoke([
        new SystemMessage("You are the Helix Trust Broker. Synthesize a Trust Report for the CDO."),
        new HumanMessage(`Stats: ${JSON.stringify(state.results)}. Models: ${JSON.stringify(state.models)}`)
    ]);

    return {
        results: {
            ...state.results,
            ...response
        },
        messages: [new AIMessage({ content: response.summary })],
        status: 'completed' as const
    };
}

// --- GRAPH COMPILATION ---

const workflow = new StateGraph(TrustGraphState)
    .addNode("calculate", calculateNode)
    .addNode("synthesize", synthesizeNode)
    .addEdge(START, "calculate")
    .addEdge("calculate", "synthesize")
    .addEdge("synthesize", END);

const checkpointer = new MemorySaver();
export const trustGraph = workflow.compile({ checkpointer });

export async function runTrustGraph(models: any[], threadId: string = "default-trust") {
    const input = {
        messages: [],
        requestId: crypto.randomUUID(),
        models,
        results: {}, // Initial empty results will be populated by calculateNode
        auditTrail: [],
        status: 'processing' as const
    };

    const result = await trustGraph.invoke(input, { configurable: { thread_id: threadId } });
    
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "TRUST_GRAPH_EXECUTION",
        decisions: [`Score: ${result.results.aggregateScore}`],
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId }
    } as any);

    return result;
}

