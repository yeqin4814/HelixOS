import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
import { invokeStructuredModel } from './inference-utils';
import crypto from 'crypto';

/**
 * Access State (Hardened v3 - LangChain)
 */
export const AccessGraphState = Annotation.Root({
    ...HelixBaseState,
    intent: Annotation<'identity' | 'role' | 'oncology' | 'unknown'>(),
});

export type AccessGraphType = typeof AccessGraphState.State;

// --- NODE FUNCTIONS ---

async function routeNode(state: AccessGraphType) {
    logger.info(`[ACCESS-GRAPH] Routing Blackwell access request...`);
    
    const lastMessage = state.messages[state.messages.length - 1];
    const userPrompt = lastMessage?.content || "";

    const model = getLangChainModel('fast');
    if (!model) throw new Error("LangChain model initialization failed");

    const schema = z.object({
        intent: z.enum(['identity', 'role', 'oncology', 'unknown'])
    });

    const { result, errors } = await invokeStructuredModel(
        model,
        [new HumanMessage(String(userPrompt))],
        schema,
        {
            component: "AccessGraph:Router",
            systemMessage: "You are the Helix Blackwell Access Router. Classify intent into identity, role, oncology, or unknown.",
            fallbackValue: { intent: 'unknown' }
        }
    );

    return { 
        intent: result.intent,
        errors: errors,
        messages: [new AIMessage({ content: `Concierge: Evaluating ${result.intent} access policies.` })]
    };
}

async function fulfillNode(state: AccessGraphType) {
    logger.info(`[ACCESS-GRAPH] Synthesizing access assessment for ${state.intent}...`);
    
    const model = getLangChainModel('default');
    if (!model) throw new Error("LangChain model initialization failed");

    const schema = z.object({
        granted: z.boolean(),
        reason: z.string(),
        scope: z.array(z.string())
    });

    const { result, errors } = await invokeStructuredModel(
        model,
        [
            new SystemMessage(`You are the Helix Blackwell Access Controller for ${state.intent}.`),
            new HumanMessage(`Evaluate access for: ${state.messages[0]?.content}`)
        ],
        schema,
        {
            component: "AccessGraph:Compliance",
            fallbackValue: { granted: false, reason: "Inference failure during assessment", scope: [] }
        }
    );

    return {
        results: result,
        finalResponse: `Access ${result.granted ? 'GRANTED' : 'DENIED'}: ${result.reason}`,
        errors: errors,
        messages: [new AIMessage({ content: result.reason })]
    };
}

// --- GRAPH COMPILATION ---

const workflow = new StateGraph(AccessGraphState)
    .addNode("router", routeNode)
    .addNode("fulfill", fulfillNode)
    .addEdge(START, "router")
    .addEdge("router", "fulfill")
    .addEdge("fulfill", END);

const checkpointer = new MemorySaver();
export const accessGraph = workflow.compile({ checkpointer });

export async function runAccessGraph(message: string, threadId: string = "default-access") {
    const input = {
        messages: [new HumanMessage(message)],
        requestId: crypto.randomUUID(),
        intent: 'unknown' as const,
        results: {},
        auditTrail: [],
        finalResponse: ""
    } as any;

    const result = await accessGraph.invoke(input, { configurable: { thread_id: threadId } });
    
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "ACCESS_GRAPH_EXECUTION",
        decisions: [result.intent, result.finalResponse],
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId }
    } as any);

    return result;
}
