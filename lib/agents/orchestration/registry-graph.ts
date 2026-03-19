import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { modelRegistryService } from '../../services/model-registry-service';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
import crypto from 'crypto';

/**
 * Registry State (Hardened v3 - LangChain)
 */
export const RegistryGraphState = Annotation.Root({
    ...HelixBaseState,
    intent: Annotation<'search' | 'benchmark' | 'certification' | 'unknown'>(),
    models: Annotation<any[]>({
        reducer: (a, b) => [...a, ...b],
        default: () => [],
    }),
    benchmarks: Annotation<Record<string, any>>({
        reducer: (a, b) => ({ ...a, ...b }),
        default: () => ({}),
    }),
});

export type RegistryGraphType = typeof RegistryGraphState.State;

// --- NODE FUNCTIONS ---

async function routeNode(state: RegistryGraphType) {
    logger.info(`[REGISTRY-GRAPH] Routing AI Registry request...`);
    
    const lastMessage = state.messages[state.messages.length - 1];
    const userPrompt = lastMessage?.content || "";

    const model = getLangChainModel('fast');
    if (!model) throw new Error("LangChain model initialization failed");

    const structuredModel = model.withStructuredOutput(z.object({
        intent: z.enum(['search', 'benchmark', 'certification', 'unknown'])
    }));

    const result = await structuredModel.invoke([
        new SystemMessage("You are the Helix AI Registry Router. Classify intent."),
        new HumanMessage(String(userPrompt))
    ]);

    return { 
        intent: result.intent,
        messages: [new AIMessage({ content: `Concierge: Let me handle that ${result.intent} task for you.` })]
    };
}

async function searchNode(state: RegistryGraphType) {
    if (state.intent !== 'search' && state.intent !== 'benchmark') return {};

    const lastMessage = state.messages.find(m => m._getType() === 'human' || (m as any).type === 'human');
    const query = String(lastMessage?.content || "");

    const results = await modelRegistryService.recommendModelsByIntent(query);
    return { models: results.slice(0, 3) };
}

async function benchmarkNode(state: RegistryGraphType) {
    if (state.intent !== 'benchmark') return {};

    const benchmarks: Record<string, any> = {};
    for (const model of state.models) {
        benchmarks[model.id] = await modelRegistryService.runBenchmark(model.id);
    }
    return { benchmarks };
}

async function finalizeNode(state: RegistryGraphType) {
    const model = getLangChainModel('default');
    if (!model) throw new Error("LangChain model initialization failed");

    const response = await model.invoke([
        new SystemMessage("You are the Helix AI Registry Concierge. Be precise, helpful, and professional."),
        new HumanMessage(`Findings for state: Intent=${state.intent}, Models=${JSON.stringify(state.models)}, Benchmarks=${JSON.stringify(state.benchmarks)}`)
    ]);

    return { 
        finalResponse: String(response.content),
        messages: [response]
    };
}

// --- GRAPH COMPILATION ---

const workflow = new StateGraph(RegistryGraphState)
    .addNode("router", routeNode)
    .addNode("search", searchNode)
    .addNode("benchmarker", benchmarkNode)
    .addNode("finalizer", finalizeNode)
    .addEdge(START, "router")
    .addEdge("router", "search")
    .addEdge("search", "benchmarker")
    .addEdge("benchmarker", "finalizer")
    .addEdge("finalizer", END);

const checkpointer = new MemorySaver();
export const registryGraph = workflow.compile({ checkpointer });

export async function runRegistryGraph(message: string, threadId: string = "default-registry") {
    const input = {
        messages: [new HumanMessage(message)],
        requestId: crypto.randomUUID(),
        intent: 'unknown' as const,
        models: [],
        benchmarks: {},
        results: {}, // From HelixBaseState
        auditTrail: []
    };

    const result = await registryGraph.invoke(input, { configurable: { thread_id: threadId } });
    
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "REGISTRY_GRAPH_EXECUTION",
        decisions: Object.keys(result.results).map(k => `${k}: ${JSON.stringify(result.results[k])}`),
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId }
    } as any);

    return result;
}

