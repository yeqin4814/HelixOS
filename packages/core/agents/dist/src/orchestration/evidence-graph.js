import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
import { tteFrameworkTool, scenarioTool } from '../evidence-agents';
import { getOntologyContextByDomain } from '@/lib/semantic-registry';
import crypto from 'crypto';
/**
 * Enterprise Evidence Graph State (Hardened v3 - LangChain)
 */
export const EvidenceGraphState = Annotation.Root(Object.assign(Object.assign({}, HelixBaseState), { request: Annotation(), intent: Annotation(), tokenUsage: Annotation({
        reducer: (a, b) => a + b,
        default: () => 0,
    }) }));
// --- NODE FUNCTIONS ---
async function classifyIntent(state) {
    logger.info(`[EvidenceGraph] Classifying intent: "${state.request.substring(0, 30)}..."`);
    const model = getLangChainModel('fast');
    if (!model)
        throw new Error("LangChain model initialization failed");
    const structuredModel = model.withStructuredOutput(z.object({
        intent: z.enum(['design', 'analytics', 'reporting', 'scoring', 'unknown'])
    }));
    const result = await structuredModel.invoke([
        new SystemMessage("Classify user intent for Evidence Generation requests."),
        new HumanMessage(state.request)
    ]);
    return { intent: result.intent };
}
async function dispatchNode(state) {
    logger.info(`[EvidenceGraph] Dispatching intent: ${state.intent}`);
    const results = {};
    try {
        if (state.intent === 'design') {
            const [tte, scenarios] = await Promise.all([
                tteFrameworkTool.execute({ concept: state.request }),
                scenarioTool.execute({ concept: state.request })
            ]);
            results.design = { tte, scenarios };
        }
        else {
            results.general = "Operation initiated.";
        }
    }
    catch (e) {
        results.error = e.message;
    }
    return { results };
}
async function synthesizeNode(state) {
    logger.info(`[EvidenceGraph] Synthesizing final response...`);
    const model = getLangChainModel('reasoning');
    if (!model)
        throw new Error("LangChain model initialization failed");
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
export async function runEvidenceGraph(request, threadId = "default-evidence") {
    const initialState = {
        messages: [],
        requestId: crypto.randomUUID(),
        request,
        intent: 'unknown',
        results: {},
        auditTrail: [],
        finalResponse: "",
        tokenUsage: 0
    };
    const result = await evidenceGraph.invoke(initialState, { configurable: { thread_id: threadId } });
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "EVIDENCE_GRAPH_EXECUTION",
        decisions: [`Intent: ${result.intent}`],
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId }
    });
    return result;
}
//# sourceMappingURL=evidence-graph.js.map