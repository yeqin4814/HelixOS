import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { HelixBaseState } from './helix-state';
import { JarvisResponseSchema, type JarvisResponse, JARVIS_SYSTEM_PROMPT } from '../jarvis-schema';
import { platformAgents } from '../platform-agents';
import { auditService } from '../semantic/audit-service';
import crypto from 'crypto';

/**
 * JARVIS State — Persistent CDO Command Context (Hardened v3 - LangChain)
 */
export const JarvisGraphState = Annotation.Root({
    ...HelixBaseState,
    request: Annotation<string>(),
    threadId: Annotation<string>(),
    intent: Annotation<'briefing' | 'action' | 'query' | 'unknown'>(),
    agentResponses: Annotation<Record<string, any>>({
        reducer: (a, b) => ({ ...a, ...b }),
        default: () => ({}),
    }),
    cards: Annotation<any[]>({
        reducer: (a, b) => [...a, ...b],
        default: () => [],
    }),
    summary: Annotation<string>(),
    suggestedFollowUps: Annotation<string[]>({
        reducer: (a, b) => [...a, ...b],
        default: () => [],
    }),
    finalResponse: Annotation<JarvisResponse>(),
});

export type JarvisGraphType = typeof JarvisGraphState.State;

// --- NODE FUNCTIONS ---

async function routeNode(state: JarvisGraphType) {
    logger.info(`[JARVIS-GRAPH] Routing: ${state.request}`);
    
    const model = getLangChainModel('fast');
    if (!model) throw new Error("LangChain model initialization failed");

    const structuredModel = model.withStructuredOutput(z.object({
        intent: z.enum(['briefing', 'action', 'query', 'unknown']),
        agents: z.array(z.string())
    }));

    const result = await structuredModel.invoke([
        new SystemMessage("You are the JARVIS Command Router. Analyze the CDO command and identify intent and required agents (quality, access, kpi, policy, search, insights, team)."),
        new HumanMessage(state.request)
    ]);

    return { 
        intent: result.intent,
        agentResponses: { _targetedAgents: result.agents }
    };
}

async function dispatchNode(state: JarvisGraphType) {
    const targetAgents = (state.agentResponses as any)._targetedAgents || [];
    logger.info(`[JARVIS-GRAPH] Dispatching to: ${targetAgents.join(', ')}`);

    const tasks = targetAgents.map(async (id: string) => {
        const agentKey = id.endsWith('-agent') ? id : `${id}-agent`;
        const agent = (platformAgents as any)[agentKey];
        if (!agent) return { [id]: "Agent not found" };

        try {
            const result = await agent.generateText(state.request);
            return { [id]: result };
        } catch (e) {
            return { [id]: `Error: ${e}` };
        }
    });

    const resultsArray = await Promise.all(tasks);
    const combinedResults = resultsArray.reduce((acc, curr) => ({ ...acc, ...curr }), {});

    return { agentResponses: combinedResults };
}

async function synthesizeNode(state: JarvisGraphType) {
    logger.info(`[JARVIS-GRAPH] Synthesizing final briefing...`);

    const model = getLangChainModel('default');
    if (!model) throw new Error("LangChain model initialization failed");

    const structuredModel = model.withStructuredOutput(JarvisResponseSchema);

    const result = await structuredModel.invoke([
        new SystemMessage(JARVIS_SYSTEM_PROMPT),
        new HumanMessage(`
            USER REQUEST: "${state.request}"
            AGENT DATA: ${JSON.stringify(state.agentResponses)}
            Synthesize the most critical 1-3 cards for the CDO. Use executive tone.
        `)
    ]);

    return {
        finalResponse: result,
        summary: result.summary,
        cards: result.cards || [],
        suggestedFollowUps: result.suggestedFollowUps || []
    };
}

// --- GRAPH COMPILATION ---

const workflow = new StateGraph(JarvisGraphState)
    .addNode("router", routeNode)
    .addNode("dispatch", dispatchNode)
    .addNode("synthesize", synthesizeNode)
    .addEdge(START, "router")
    .addEdge("router", "dispatch")
    .addEdge("dispatch", "synthesize")
    .addEdge("synthesize", END);

const checkpointer = new MemorySaver();
export const jarvisGraph = workflow.compile({ checkpointer });

export async function runJarvisGraph(request: string, threadId: string = "default-jarvis") {
    const initialState = {
        messages: [],
        requestId: crypto.randomUUID(),
        request,
        threadId,
        intent: 'unknown',
        agentResponses: {},
        cards: [],
        summary: "",
        suggestedFollowUps: [],
        auditTrail: [],
        finalResponse: null as any
    } as any;
    
    const result = await jarvisGraph.invoke(initialState, { configurable: { thread_id: threadId } });
    
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "JARVIS_COMMAND_EXECUTION",
        decisions: [`Executed command: ${request}`, `Intent: ${result.intent}`],
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId, intent: result.intent }
    } as any);

    return result;
}

