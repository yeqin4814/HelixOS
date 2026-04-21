import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
import { invokeStructuredModel } from './inference-utils';
import crypto from 'crypto';

/**
 * Trust State (Hardened v3 - LangChain)
 */
export const TrustGraphState = Annotation.Root({
    ...HelixBaseState,
    intent: Annotation<'compliance' | 'risk' | 'governance' | 'unknown'>(),
    status: Annotation<string>(),
});

export type TrustGraphType = typeof TrustGraphState.State;

// --- NODE FUNCTIONS ---

async function routeNode(state: TrustGraphType) {
    logger.info(`[TRUST-GRAPH] Routing Blackwell trust request...`);
    
    const lastMessage = state.messages[state.messages.length - 1];
    const userPrompt = lastMessage?.content || "";

    const model = getLangChainModel('fast');
    if (!model) throw new Error("LangChain model initialization failed");

    const schema = z.object({
        intent: z.enum(['compliance', 'risk', 'governance', 'unknown'])
    });

    const { result, errors } = await invokeStructuredModel(
        model,
        [new HumanMessage(String(userPrompt))],
        schema,
        {
            component: "TrustGraph:Router",
            systemMessage: "You are the Helix Blackwell Trust Router. Classify intent into compliance, risk, governance, or unknown.",
            fallbackValue: { intent: 'unknown' }
        }
    );

    return { 
        intent: result.intent,
        errors: errors,
        messages: [new AIMessage({ content: `Concierge: Analyzing ${result.intent} trust framework.` })]
    };
}

async function synthesizeNode(state: TrustGraphType) {
    logger.info(`[TRUST-GRAPH] Synthesizing trust score...`);
    
    const model = getLangChainModel('default');
    if (!model) throw new Error("LangChain model initialization failed");

    const schema = z.object({
        trustScore: z.number().min(0).max(100),
        verdict: z.string(),
        flags: z.array(z.string())
    });

    const { result, errors } = await invokeStructuredModel(
        model,
        [
            new SystemMessage(`You are the Helix Blackwell Trust Advisor.`),
            new HumanMessage(`Evaluate trust for: ${state.messages[0]?.content}`)
        ],
        schema,
        {
            component: "TrustGraph:Synthesis",
            fallbackValue: { trustScore: 0, verdict: "Trust assessment failed", flags: ["Inference Failure"] }
        }
    );

    return {
        results: result,
        finalResponse: `Trust Score: ${result.trustScore}. Verdict: ${result.verdict}`,
        status: 'completed',
        errors: errors,
        messages: [new AIMessage({ content: result.verdict })]
    };
}

// --- GRAPH COMPILATION ---

const workflow = new StateGraph(TrustGraphState)
    .addNode("router", routeNode)
    .addNode("synthesize", synthesizeNode)
    .addEdge(START, "router")
    .addEdge("router", "synthesize")
    .addEdge("synthesize", END);

const checkpointer = new MemorySaver();
export const trustGraph = workflow.compile({ checkpointer });

export async function runTrustGraph(message: string | any[], threadId: string = "default-trust") {
    const prompt = typeof message === 'string' ? message : JSON.stringify(message);
    const input = {
        messages: [new HumanMessage(prompt)],
        requestId: crypto.randomUUID(),
        intent: 'unknown' as const,
        results: {},
        auditTrail: [],
        finalResponse: ""
    } as any;

    const result = await trustGraph.invoke(input, { configurable: { thread_id: threadId } });
    
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "TRUST_GRAPH_EXECUTION",
        decisions: [result.intent, result.finalResponse],
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId }
    } as any);

    return result;
}
