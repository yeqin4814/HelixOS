import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { auditService } from '../semantic/audit-service';
import { HelixBaseState } from './helix-state';
import { invokeStructuredModel } from './inference-utils';
import { watchmanOrchestrator } from '../quality/watchman-orchestrator';
import { auditorOrchestrator } from '../quality/auditor-orchestrator';
import { bandQualityStatus } from '@/lib/domain/quality/quality-status-service';
import crypto from 'crypto';

/**
 * QualityGraphState (Hardened v3 - LangChain)
 */
export const QualityGraphState = Annotation.Root({
    ...HelixBaseState,
    intent: Annotation<'audit' | 'kpi' | 'mitigate' | 'unknown'>(),
    assessment: Annotation<any>(),
    auditResults: Annotation<any>(),
});

export const QualityStateAnnotation = QualityGraphState;

export type QualityGraphType = typeof QualityGraphState.State;

function toScore(value: unknown): number {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return 0;
    if (parsed < 0) return 0;
    if (parsed > 100) return 100;
    return Math.round(parsed);
}

// --- NODE FUNCTIONS ---

/**
 * Node 1: Quality Intent Classification (FAST REGEX)
 */
async function classifyIntent(state: QualityGraphType) {
    logger.info(`[QualityGraph] Classifying intent using Regex...`);
    
    const lastMessage = state.messages[state.messages.length - 1];
    const userPrompt = String(lastMessage?.content || "").toLowerCase();

    let intent: QualityGraphType['intent'] = 'unknown';
    
    if (userPrompt.match(/audit|compliance|rule|score|policy/i)) {
        intent = 'audit';
    } else if (userPrompt.match(/kpi|performance|metric|accuracy|rate/i)) {
        intent = 'kpi';
    } else if (userPrompt.match(/mitigate|fix|remediate|anomaly|drift/i)) {
        intent = 'mitigate';
    }

    return { 
        intent,
        auditTrail: [`Regex routed to: ${intent}`]
    };
}

/**
 * Node 2: Resource Gathering (PARALLEL SUB-AGENTS)
 */
async function gatherEvidence(state: QualityGraphType) {
    logger.info(`[QualityGraph] Invoking specialized sub-orchestrators for intent: ${state.intent}`);
    const results: Record<string, any> = {};
    const trails: string[] = [];
    
    const lastMessage = [...state.messages].reverse().find((m) => m instanceof HumanMessage);
    const requestText = String(lastMessage?.content || "");

    const tasks: Promise<void>[] = [];

    if (state.intent === 'kpi' || state.intent === 'audit' || state.intent === 'unknown') {
        tasks.push((async () => {
            const auditRes = await (auditorOrchestrator as any).generateText(requestText, { skipSummary: true });
            results.audit = auditRes.state;
            trails.push(`Auditor telemetry: Score ${auditRes.state.score}%`);
        })());
    }

    if (state.intent === 'mitigate' || state.intent === 'audit' || state.intent === 'unknown') {
        tasks.push((async () => {
            const tableName = requestText.match(/table\s+['"]?(\w+)['"]?/i)?.[1] || 'PATIENT_CORE';
            const watchmanRes = await watchmanOrchestrator.execute(tableName, { skipSummary: true });
            results.watchman = watchmanRes;
            trails.push(`Watchman telemetry for ${tableName}: ${watchmanRes.status}`);
        })());
    }

    await Promise.all(tasks);

    return { 
        results, 
        auditTrail: trails.length > 0 ? trails : [`Processed general ${state.intent} request.`] 
    };
}

/**
 * Node 3: Synthesis & Action (REASONING TIER)
 */
async function synthesisNode(state: QualityGraphType) {
    logger.info(`[QUALITY-GRAPH] Synthesizing Blackwell quality report...`);
    
    const contextStr = state.messages.map(m => m.content).join("\n").substring(0, 3000); 

    const model = getLangChainModel('reasoning');
    if (!model) throw new Error("Reasoning model initialization failed");

    const schema = z.object({
        score: z.number().min(0).max(100),
        findings: z.array(z.string()),
        recommendation: z.string()
    });

    const { result, errors } = await invokeStructuredModel(
        model,
        [new HumanMessage(`Analyze this clinical throughput data and provide a quality assessment:\n${contextStr}`)],
        schema,
        {
            component: "QualityGraph:Synthesis",
            systemMessage: "You are the Helix Blackwell Quality Auditor. Provide an evidence-based quality score and findings. Be concise.",
            fallbackValue: { score: 0, findings: ['Inference failure during synthesis'], recommendation: 'Retry assessment' }
        }
    );

    const score = toScore(result.score);
    const status = bandQualityStatus(score);
    const deterministicAssessment = {
        score,
        status,
        findings: result.findings,
        recommendation: result.recommendation,
    };

    return { 
        assessment: deterministicAssessment,
        finalResponse: `Quality Audit: Score ${score} [${status}]. ${result.recommendation}`,
        auditResults: deterministicAssessment,
        errors: errors,
        messages: [new AIMessage({ content: `Quality Audit: Score ${score} [${status}]. ${result.recommendation}` })]
    };
}

// --- GRAPH COMPILATION ---

const workflow = new StateGraph(QualityGraphState)
    .addNode("classifyIntent", classifyIntent)
    .addNode("gatherEvidence", gatherEvidence)
    .addNode("synthesis", synthesisNode)
    .addEdge(START, "classifyIntent")
    .addEdge("classifyIntent", "gatherEvidence")
    .addEdge("gatherEvidence", "synthesis")
    .addEdge("synthesis", END);

const checkpointer = new MemorySaver();
export const qualityGraph = workflow.compile({ checkpointer });

export async function runQualityGraph(message: string, threadId: string = "default-quality") {
    const input = {
        messages: [new HumanMessage(message)],
        requestId: crypto.randomUUID(),
        intent: 'unknown' as const,
        results: {},
        auditTrail: []
    } as any;

    const result = await qualityGraph.invoke(input, { configurable: { thread_id: threadId } });
    
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "QUALITY_GRAPH_EXECUTION",
        decisions: Object.keys(result.results || {}).map(k => `${k}: ${JSON.stringify(result.results[k])}`),
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId }
    } as any);

    return result;
}

/**
 * A single node-transition update from the quality graph. Keyed by node name
 * (`classifyIntent` | `gatherEvidence` | `synthesis`), value is that node's
 * partial state update. Emitted by `streamQualityGraph` via LangGraph
 * `streamMode: "updates"` so the orchestrator can drive phase events from REAL
 * node transitions (M8 Phase 1 — quality has no token stream, only structured
 * node output).
 */
export type QualityGraphUpdate = Record<string, Partial<QualityGraphType>>;

/**
 * Streaming variant of {@link runQualityGraph}. Yields one update per node as
 * the graph advances, then performs the same audit log on completion. The
 * checkpointer + `thread_id` make the run resumable (loop-engineering P7).
 */
export async function* streamQualityGraph(
    message: string,
    threadId: string = "default-quality"
): AsyncGenerator<QualityGraphUpdate, void, unknown> {
    const input = {
        messages: [new HumanMessage(message)],
        requestId: crypto.randomUUID(),
        intent: 'unknown' as const,
        results: {},
        auditTrail: []
    } as any;

    const stream = await qualityGraph.stream(input, {
        configurable: { thread_id: threadId },
        streamMode: "updates",
    });

    const seenResults: Record<string, unknown> = {};
    for await (const update of stream) {
        const typed = update as QualityGraphUpdate;
        for (const nodeUpdate of Object.values(typed)) {
            if (nodeUpdate && typeof nodeUpdate === "object" && "results" in nodeUpdate) {
                Object.assign(seenResults, (nodeUpdate as { results?: Record<string, unknown> }).results ?? {});
            }
        }
        yield typed;
    }

    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "QUALITY_GRAPH_STREAM",
        decisions: Object.keys(seenResults).map((k) => `${k}: ${JSON.stringify(seenResults[k])}`),
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId },
    } as any);
}
