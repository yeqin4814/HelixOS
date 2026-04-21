import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { 
    reasoningModel, 
    instrumentedGenerateText,
    logger 
} from "@/lib/agents/voltagent-config";
import { watchmanOrchestrator } from "./watchman-orchestrator";
import { auditorOrchestrator } from "./auditor-orchestrator";

/**
 * Quality Center Graph State
 */
export const QualityStateAnnotation = Annotation.Root({
    query: Annotation<string>(),
    intent: Annotation<'audit' | 'kpi' | 'mitigate' | 'unknown'>(),
    auditResults: Annotation<any>(),
    watchmanResults: Annotation<any>(),
    finalResponse: Annotation<{
        score: number;
        status: string;
        findings: string[];
        recommendation: string;
    } | null>(),
});

export type QualityState = typeof QualityStateAnnotation.State;

/**
 * Node 1: Classifier
 * Deterministic intent detection
 */
async function classifierNode(state: QualityState) {
    const query = state.query.toLowerCase();
    let intent: 'audit' | 'kpi' | 'mitigate' | 'unknown' = 'unknown';

    if (query.match(/audit|compliance|rule|score|policy/i)) {
        intent = 'audit';
    } else if (query.match(/kpi|performance|metric|accuracy|rate/i)) {
        intent = 'kpi';
    } else if (query.match(/mitigate|fix|remediate|anomaly|drift/i)) {
        intent = 'mitigate';
    }

    return { intent };
}

/**
 * Node 2: Auditor (Parallelizable)
 */
async function auditorNode(state: QualityState) {
    const enabled = state.intent === 'audit' || state.intent === 'kpi' || state.intent === 'unknown';
    if (!enabled) return { auditResults: null };

    try {
        const auditRes = await (auditorOrchestrator as any).generateText(state.query, { skipSummary: true });
        return { auditResults: auditRes.state };
    } catch (e) {
        logger.error(`[QUALITY-GRAPH] Auditor failed: ${e}`);
        return { auditResults: { error: String(e) } };
    }
}

/**
 * Node 3: Watchman (Parallelizable)
 */
async function watchmanNode(state: QualityState) {
    const enabled = state.intent === 'audit' || state.intent === 'mitigate' || state.intent === 'unknown';
    if (!enabled) return { watchmanResults: null };

    try {
        const tableName = state.query.match(/table\s+['"]?(\w+)['"]?/i)?.[1] || 'PATIENT_CORE';
        const result = await watchmanOrchestrator.execute(tableName, { skipSummary: true } as any);
        return { watchmanResults: result };
    } catch (e) {
        logger.error(`[QUALITY-GRAPH] Watchman failed: ${e}`);
        return { watchmanResults: { error: String(e) } };
    }
}

/**
 * Node 4: Synthesis
 */
async function synthesizerNode(state: QualityState) {
    logger.info(`[QUALITY-GRAPH] Synthesizing assessment...`);
    
    const result = await instrumentedGenerateText({
        model: reasoningModel,
        prompt: `You are the Helix Blackwell Quality Auditor.
        Analyze this clinical quality data:
        Query: ${state.query}
        Auditor Results: ${JSON.stringify(state.auditResults)}
        Watchman Results: ${JSON.stringify(state.watchmanResults)}
        
        Return an evidence-based quality assessment with score (0-100), status, findings, and recommendation.`,
        taskName: 'quality-synthesis',
        output: 'object',
        schema: z.object({
            score: z.number().min(0).max(100),
            status: z.enum(['pass', 'warn', 'fail']),
            findings: z.array(z.string()),
            recommendation: z.string()
        })
    });

    return {
        finalResponse: (result as any).object
    };
}

/**
 * Quality Center LangGraph Definition
 */
const workflow = new StateGraph(QualityStateAnnotation)
    .addNode("classifier", classifierNode)
    .addNode("auditor", auditorNode)
    .addNode("watchman", watchmanNode)
    .addNode("synthesizer", synthesizerNode)
    
    .addEdge("__start__", "classifier")
    .addEdge("classifier", "auditor")
    .addEdge("classifier", "watchman")
    .addEdge("auditor", "synthesizer")
    .addEdge("watchman", "synthesizer")
    .addEdge("synthesizer", END);

export const qualityGraph = workflow.compile();

/**
 * Helper to run the Quality audit graph
 */
export async function runQualityGraph(query: string, threadId?: string) {
    return await qualityGraph.invoke(
        { query, intent: 'unknown', auditResults: null, watchmanResults: null, finalResponse: null },
        { configurable: { thread_id: threadId || 'default-quality' } }
    );
}
