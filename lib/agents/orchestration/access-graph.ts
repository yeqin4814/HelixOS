import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { gatekeeperAgent, provisionerAgent, reviewerAgent } from '../access/sub-agents';
import { auditService } from '../semantic/audit-service';
import { HelixBaseState } from './helix-state';
import crypto from 'crypto';

/**
 * AccessGraphState (Hardened v3 - LangChain)
 */
export const AccessGraphState = Annotation.Root({
    ...HelixBaseState,
    intent: Annotation<'request' | 'provision' | 'review' | 'unknown'>(),
    securityAudit: Annotation<string[]>({
        reducer: (a, b) => [...a, ...b],
        default: () => [],
    }),
});

export type AccessGraphType = typeof AccessGraphState.State;

// --- NODE FUNCTIONS ---

/**
 * Node 1: Intent Classification (Reasoning Node)
 */
async function classifyIntent(state: AccessGraphType) {
    logger.info(`[AccessGraph] Classifying access intent using LangChain...`);
    
    const lastMessage = state.messages[state.messages.length - 1];
    const userPrompt = lastMessage?.content || "";

    const model = getLangChainModel('fast');
    if (!model) throw new Error("LangChain model initialization failed");

    const response = await model.invoke([
        new SystemMessage("You are the Helix OS Access Router. Classify intent as 'request', 'provision', or 'review'. Respond with ONLY the category."),
        new HumanMessage(String(userPrompt))
    ]);

    const intentText = String(response.content).toLowerCase();
    const intent: AccessGraphType['intent'] = intentText.includes('provision') ? 'provision' 
                 : intentText.includes('review') ? 'review' 
                 : 'request';

    return { 
        intent,
        messages: [response]
    };
}

/**
 * Node 2: Parallel Dispatch (Action Node)
 */
async function dispatchActions(state: AccessGraphType) {
    logger.info(`[AccessGraph] Dispatching specialized agents for: ${state.intent}`);
    
    const results: Record<string, any> = {};
    const securityAudit: string[] = [];

    const lastMessage = state.messages.find(m => m instanceof HumanMessage);
    const requestText = String(lastMessage?.content || "");
    
    if (state.intent === 'request') {
        const res = await (gatekeeperAgent as any).generateText(requestText);
        results.gatekeeper = res.state;
        securityAudit.push("Gatekeeper validated request integrity.");
    } else if (state.intent === 'provision') {
        const res = await (provisionerAgent as any).generateText(requestText);
        results.provisioner = res.state;
        securityAudit.push("Provisioner initiated identity mapping.");
    } else if (state.intent === 'review') {
        const res = await (reviewerAgent as any).generateText(requestText);
        results.reviewer = res.state;
        securityAudit.push("Reviewer started access certification audit.");
    }

    return { results, securityAudit };
}

/**
 * Node 3: Policy Synthesis (Governance Node)
 */
async function synthesis(state: AccessGraphType) {
    logger.info(`[AccessGraph] Synthesizing final decision...`);
    
    const model = getLangChainModel('reasoning');
    if (!model) throw new Error("LangChain model initialization failed");

    const response = await model.invoke([
        new SystemMessage("You are the Helix Access Supervisor."),
        new HumanMessage(`Synthesize access decision for current state. Findings: ${JSON.stringify(state.results)}`)
    ]);

    return { 
        finalResponse: String(response.content) || "Access evaluation complete.",
        messages: [response],
        securityAudit: ["Final policy synthesis completed."]
    };
}

// --- GRAPH COMPILATION ---

const workflow = new StateGraph(AccessGraphState)
    .addNode("classifyIntent", classifyIntent)
    .addNode("dispatch", dispatchActions)
    .addNode("synthesis", synthesis)
    .addEdge(START, "classifyIntent")
    .addEdge("classifyIntent", "dispatch")
    .addEdge("dispatch", "synthesis")
    .addEdge("synthesis", END);

const checkpointer = new MemorySaver();
export const accessGraph = workflow.compile({ checkpointer });

export async function runAccessGraph(message: string, threadId: string = "default-access") {
    const input = {
        messages: [new HumanMessage(message)],
        requestId: crypto.randomUUID(),
        intent: 'unknown' as const,
        results: {},
        securityAudit: [],
        auditTrail: []
    };

    const result = await accessGraph.invoke(input, { configurable: { thread_id: threadId } });
    
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "ACCESS_GRAPH_EXECUTION",
        decisions: Object.keys(result.results).map(k => `${k}: ${JSON.stringify(result.results[k])}`),
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId }
    } as any);

    return result;
}

