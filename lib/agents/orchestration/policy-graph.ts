import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { sentinelAgent, enforcerAgent, codifierAgent } from '../policy/sub-agents';
import { policySearchTool } from '../policy/tools';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
import { invokeStructuredModel } from './inference-utils';
import crypto from 'crypto';

/**
 * Policy State (Hardened v3 - LangChain)
 */
export const PolicyGraphState = Annotation.Root({
    ...HelixBaseState,
    intent: Annotation<'access' | 'quality' | 'registry' | 'insights' | 'trust' | 'unknown'>(),
});

export type PolicyGraphType = typeof PolicyGraphState.State;

// --- NODE FUNCTIONS ---

async function routeNode(state: PolicyGraphType) {
    logger.info(`[POLICY-GRAPH] Routing Blackwell request...`);
    
    const lastMessage = state.messages[state.messages.length - 1];
    const userPrompt = lastMessage?.content || "";

    const model = getLangChainModel('fast');
    if (!model) throw new Error("LangChain model initialization failed");

    const schema = z.object({
        intent: z.enum(['access', 'quality', 'registry', 'insights', 'trust', 'unknown'])
    });

    const { result, errors } = await invokeStructuredModel(
        model,
        [new HumanMessage(String(userPrompt))],
        schema,
        {
            component: "PolicyGraph:Router",
            systemMessage: "You are the Helix Blackwell Router. Classify intent into access, quality, registry, insights, trust, or unknown.",
            fallbackValue: { intent: 'unknown' }
        }
    );

    return { 
        intent: result.intent,
        errors: errors,
        messages: [new AIMessage({ content: `Concierge: Mapping request to ${result.intent} graph.` })]
    };
}

async function executeNode(state: PolicyGraphType) {
    logger.info(`[POLICY-GRAPH] Executing for intent: ${state.intent}`);
    
    const lastMessage = state.messages.find(m => m instanceof HumanMessage);
    const requestText = String(lastMessage?.content || "");
    
    const results: Record<string, any> = {};

    switch (state.intent) {
        case 'access':
            results.general = "Delegated to Access Graph";
            break;
        case 'quality':
            results.general = "Delegated to Quality Graph";
            break;
        case 'unknown':
        default:
            results.general = "Policy handling initiated.";
    }

    return { results };
}

async function synthesizeNode(state: PolicyGraphType) {
    const model = getLangChainModel('default');
    if (!model) throw new Error("LangChain model initialization failed");

    const response = await model.invoke([
        new SystemMessage("You are the Helix OS Policy Supervisor."),
        new HumanMessage(`Synthesize findings: ${JSON.stringify(state.results)} for request context.`)
    ]);

    return { 
        finalResponse: String(response.content),
        messages: [response]
    };
}

// --- GRAPH COMPILATION ---

const workflow = new StateGraph(PolicyGraphState)
    .addNode("router", routeNode)
    .addNode("execute", executeNode)
    .addNode("synthesize", synthesizeNode)
    .addEdge(START, "router")
    .addEdge("router", "execute")
    .addEdge("execute", "synthesize")
    .addEdge("synthesize", END);

const checkpointer = new MemorySaver();
export const policyGraph = workflow.compile({ checkpointer });

export async function runPolicyGraph(message: string, threadId: string = "default-policy") {
    const input = {
        messages: [new HumanMessage(message)],
        requestId: crypto.randomUUID(),
        intent: 'unknown' as const,
        results: {},
        auditTrail: []
    } as any;

    const result = await policyGraph.invoke(input, { configurable: { thread_id: threadId } });
    
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "POLICY_GRAPH_EXECUTION",
        decisions: Object.keys(result.results || {}).map(k => `${k}: ${JSON.stringify(result.results[k])}`),
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId }
    } as any);

    return result;
}
