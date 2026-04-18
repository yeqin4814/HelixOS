import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
import { semanticSubAgents } from '../semantic/sub-agents';
import crypto from 'crypto';

/**
 * Semantic State (Hardened v3 - LangChain)
 */
export const SemanticGraphState = Annotation.Root({
    ...HelixBaseState,
    request: Annotation<string>(),
    plan: Annotation<any>(),
});

export type SemanticGraphType = typeof SemanticGraphState.State;

// --- NODE FUNCTIONS ---

async function planNode(state: SemanticGraphType) {
    const model = getLangChainModel('reasoning');
    if (!model) throw new Error("LangChain model initialization failed");

    const structuredModel = model.withStructuredOutput(z.object({
        tasks: z.array(z.object({
            agentIntent: z.string(),
            objective: z.string()
        })),
        rationale: z.string()
    }));

    const result = await structuredModel.invoke([
        new SystemMessage("Analyze user request for EASL planning and decomposition into agent tasks."),
        new HumanMessage(state.request)
    ]);

    return { plan: result };
}

async function executeNode(state: SemanticGraphType) {
    const tasks = state.plan.tasks.slice(0, 2);
    const results: Record<string, any> = {};
    const model = getLangChainModel('fast');
    if (!model) throw new Error("LangChain model initialization failed");

    await Promise.all(tasks.map(async (task: any) => {
        const subAgent = semanticSubAgents.find(sa => sa.name.toLowerCase().includes(task.agentIntent.toLowerCase()));
        if (!subAgent) return;

        const response = await model.invoke([
            new SystemMessage(`You are the ${subAgent.name}. Task: ${task.agentIntent}. Be concise.`),
            new HumanMessage(task.objective)
        ]);
        results[task.agentIntent] = String(response.content);
    }));

    return { results };
}

async function synthesizeNode(state: SemanticGraphType) {
    const model = getLangChainModel('fast');
    if (!model) throw new Error("LangChain model initialization failed");

    const response = await model.invoke([
        new SystemMessage("You are the EASL Synthesizer. Be extremely brief, < 25 words."),
        new HumanMessage(`Synthesize results for: "${state.request}". Data: ${JSON.stringify(state.results)}`)
    ]);

    return { 
        finalResponse: String(response.content),
        messages: [response]
    };
}

// --- GRAPH COMPILATION ---

const workflow = new StateGraph(SemanticGraphState)
    .addNode("planner", planNode)
    .addNode("executor", executeNode)
    .addNode("synthesizer", synthesizeNode)
    .addEdge(START, "planner")
    .addEdge("planner", "executor")
    .addEdge("executor", "synthesizer")
    .addEdge("synthesizer", END);

const checkpointer = new MemorySaver();
export const semanticGraph = workflow.compile({ checkpointer });

export async function runSemanticGraph(request: string, threadId: string = "default-semantic") {
    const initialState = {
        messages: [],
        requestId: crypto.randomUUID(),
        request,
        results: {},
        auditTrail: [],
        finalResponse: ""
    } as any;

    const result = await semanticGraph.invoke(initialState, { configurable: { thread_id: threadId } });
    
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "SEMANTIC_GRAPH_EXECUTION",
        decisions: [`Planned ${result.plan?.tasks?.length} tasks`],
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId }
    } as any);

    return result;
}

