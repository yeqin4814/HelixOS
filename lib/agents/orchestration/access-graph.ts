import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { gatekeeperAgent, provisionerAgent, reviewerAgent } from '../access/sub-agents';
import { auditService } from '../semantic/audit-service';
import { HelixBaseState } from './helix-state';
import crypto from 'crypto';

/**
 * AccessGraphState (Optimized for Latency)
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

// --- FAST UTILS ---

/**
 * Fast Regex Classifier for Access Intent
 */
function classifyAccessIntentFast(message: string): AccessGraphType['intent'] {
    const text = message.toLowerCase();
    if (text.includes('provision') || text.includes('grant') || text.includes('setup')) return 'provision';
    if (text.includes('review') || text.includes('audit') || text.includes('check')) return 'review';
    return 'request';
}

// --- NODE FUNCTIONS ---

/**
 * Node 1: Fast Intent & Sub-Agent Dispatch
 * Merges classification and action dispatch to save a graph hop.
 */
async function dispatchNode(state: AccessGraphType) {
    const lastMessage = state.messages[state.messages.length - 1];
    const userPrompt = String(lastMessage?.content || "");
    
    // 1. Fast Classification (Regex)
    const intent = classifyAccessIntentFast(userPrompt);
    logger.info(`[AccessGraph] Fast Classified intent: ${intent}`);
    
    const results: Record<string, any> = {};
    const securityAudit: string[] = [];

    // 2. Direct Sub-Agent Execution
    if (intent === 'request') {
        const res = await (gatekeeperAgent as any).generateText(userPrompt);
        results.gatekeeper = res.state;
        securityAudit.push("Gatekeeper validated request integrity.");
    } else if (intent === 'provision') {
        const res = await (provisionerAgent as any).generateText(userPrompt);
        results.provisioner = res.state;
        securityAudit.push("Provisioner initiated identity mapping.");
    } else if (intent === 'review') {
        const res = await (reviewerAgent as any).generateText(userPrompt);
        results.reviewer = res.state;
        securityAudit.push("Reviewer started access certification audit.");
    }

    return { 
        intent,
        results, 
        securityAudit 
    };
}

/**
 * Node 2: Fast Policy Synthesis (Fast Tier)
 */
async function fulfillNode(state: AccessGraphType) {
    logger.info(`[AccessGraph] Fast synthesizing final decision...`);
    
    // Using 'fast' tier for synthesis summary
    const model = getLangChainModel('fast');
    if (!model) throw new Error("LangChain model initialization failed");

    const response = await model.invoke([
        new SystemMessage("You are the Helix Access Supervisor. Synthesize a concise final decision based on sub-agent findings."),
        new HumanMessage(`Findings: ${JSON.stringify(state.results)}`)
    ]);

    return { 
        finalResponse: String(response.content) || "Access evaluation complete.",
        messages: [response],
        securityAudit: ["Final policy synthesis completed."]
    };
}

// --- GRAPH COMPILATION ---

const workflow = new StateGraph(AccessGraphState)
    .addNode("dispatch", dispatchNode)
    .addNode("fulfill", fulfillNode)
    .addEdge(START, "dispatch")
    .addEdge("dispatch", "fulfill")
    .addEdge("fulfill", END);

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
    
    // FIRE-AND-FORGET: Audit logging in background to avoid blocking response
    auditService.logAction({
        requestorId: "SYSTEM",
        action: "ACCESS_GRAPH_EXECUTION",
        decisions: Object.keys(result.results).map(k => `${k}: ${JSON.stringify(result.results[k])}`),
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId, intent: result.intent }
    } as any).catch(err => logger.error("Failed to log audit in background", err));

    return result;
}
