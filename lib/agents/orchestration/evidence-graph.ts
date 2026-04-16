import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
import { tteFrameworkTool, scenarioTool } from '../evidence-agents';
import { getOntologyContextByDomain } from '../../semantic-registry';
import crypto from 'crypto';

/**
 * Enterprise Evidence Graph State (Hardened v3 - LangChain)
 */
export const EvidenceGraphState = Annotation.Root({
    ...HelixBaseState,
    request: Annotation<string>(),
    intent: Annotation<'design' | 'analytics' | 'reporting' | 'scoring' | 'unknown'>(),
    tokenUsage: Annotation<number>({
        reducer: (a, b) => a + b,
        default: () => 0,
    }),
});

export type EvidenceGraphType = typeof EvidenceGraphState.State;

// --- NODE FUNCTIONS ---

async function classifyIntent(state: EvidenceGraphType) {
    logger.info(`[EvidenceGraph] Classifying intent: "${state.request.substring(0, 30)}..."`);
    
    const model = getLangChainModel('fast');
    if (!model) throw new Error("LangChain model initialization failed");

    const structuredModel = model.withStructuredOutput(z.object({
        intent: z.enum(['design', 'analytics', 'reporting', 'scoring', 'unknown'])
    }));

    const result = await structuredModel.invoke([
        new SystemMessage("Classify user intent for Evidence Generation requests."),
        new HumanMessage(state.request)
    ]);

    return { intent: result.intent };
}

async function dispatchNode(state: EvidenceGraphType) {
    logger.info(`[EvidenceGraph] Dispatching intent: ${state.intent}`);
    const results: any = {};

    try {
        if (state.intent === 'design') {
            const [tte, scenarios] = await Promise.all([
                (tteFrameworkTool as any).execute({ concept: state.request }),
                (scenarioTool as any).execute({ concept: state.request })
            ]);
            results.design = { tte, scenarios };
        } else {
            results.general = "Operation initiated.";
        }
    } catch (e: any) {
        results.error = e.message;
    }

    return { results };
}

async function synthesizeNode(state: EvidenceGraphType) {
    logger.info(`[EvidenceGraph] Synthesizing final response...`);
    const model = getLangChainModel('reasoning');
    if (!model) throw new Error("LangChain model initialization failed");

    const response = await model.invoke([
        new SystemMessage("You are the Enterprise Evidence Analyst. Synthesize the RWE response based on input data and results."),
        new HumanMessage(`
            Request: ${state.request}
            Results: ${JSON.stringify(state.results)}
            Ontology: ${getOntologyContextByDomain('Global')}
        `)
    ]);

    return { 
        finalResponse: String(response.content),
        messages: [response]
    };
}

// --- GRAPH COMPILATION ---

const workflow = new StateGraph(EvidenceGraphState)
    .addNode("classify", classifyIntent)
    .addNode("dispatch", dispatchNode)
    .addNode("synthesize", synthesizeNode)
    .addEdge(START, "classify")
    .addEdge("classify", "dispatch")
    .addEdge("dispatch", "synthesize")
    .addEdge("synthesize", END);

const checkpointer = new MemorySaver();
export const evidenceGraph = workflow.compile({ checkpointer });

export async function runEvidenceGraph(request: string, threadId: string = "default-evidence") {
    const initialState = {
        messages: [],
        requestId: crypto.randomUUID(),
        request,
        intent: 'unknown',
        results: {},
        auditTrail: [],
        finalResponse: "",
        tokenUsage: 0
    } as any;

    const result = await evidenceGraph.invoke(initialState, { configurable: { thread_id: threadId } });
    
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "EVIDENCE_GRAPH_EXECUTION",
        decisions: [`Intent: ${result.intent}`],
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId }
    } as any);

    return result;
}

