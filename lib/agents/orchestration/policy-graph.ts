import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { sentinelAgent, enforcerAgent, codifierAgent } from '../policy/sub-agents';
import { policySearchTool } from '../policy/tools';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
import crypto from 'crypto';

/**
 * Policy State (Hardened v3 - LangChain)
 */
export const PolicyGraphState = Annotation.Root({
    ...HelixBaseState,
    intent: Annotation<'search' | 'compliance' | 'lifecycle' | 'enforcement' | 'codify' | 'unknown'>(),
});

export type PolicyGraphType = typeof PolicyGraphState.State;

// --- NODE FUNCTIONS ---

async function routeNode(state: PolicyGraphType) {
    const lastMessage = state.messages[state.messages.length - 1];
    const userPrompt = lastMessage?.content || "";

    const model = getLangChainModel('fast');
    if (!model) throw new Error("LangChain model initialization failed");

    const structuredModel = model.withStructuredOutput(z.object({
        intent: z.enum(['search', 'compliance', 'lifecycle', 'enforcement', 'codify', 'unknown'])
    }));

    const result = await structuredModel.invoke([
        new SystemMessage("You are the Helix OS Policy Router. Classify the user intent."),
        new HumanMessage(String(userPrompt))
    ]);

    return { 
        intent: result.intent,
        messages: [new AIMessage({ content: `Routing to: ${result.intent}` })]
    };
}

async function executeNode(state: PolicyGraphType) {
    logger.info(`[POLICY-GRAPH] Executing for intent: ${state.intent}`);
    
    const lastMessage = state.messages.find(m => m instanceof HumanMessage);
    const requestText = String(lastMessage?.content || "");
    
    let result;
    const results: Record<string, any> = {};

    switch (state.intent) {
        case 'search':
            result = await (policySearchTool as any).execute({ query: requestText });
            results.search = result;
            break;
        case 'compliance':
            result = await (sentinelAgent as any).generateText(requestText);
            results.sentinel = result.state;
            break;
        case 'enforcement':
            result = await (enforcerAgent as any).generateText(requestText);
            results.enforcer = result.state;
            break;
        case 'codify':
            result = await (codifierAgent as any).generateText(requestText);
            results.codifier = result.state;
            break;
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
    };

    const result = await policyGraph.invoke(input, { configurable: { thread_id: threadId } });
    
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "POLICY_GRAPH_EXECUTION",
        decisions: Object.keys(result.results).map(k => `${k}: ${JSON.stringify(result.results[k])}`),
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId }
    } as any);

    return result;
}

