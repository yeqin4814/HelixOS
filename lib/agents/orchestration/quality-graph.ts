import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger, voltOpsConfig } from '../voltagent-config';
import { auditService } from '../semantic/audit-service';
import { HelixBaseState } from './helix-state';
import crypto from 'crypto';


/**
 * QualityGraphState (Hardened v3 - LangChain)
 */
export const QualityGraphState = Annotation.Root({
    ...HelixBaseState,
    intent: Annotation<'audit' | 'kpi' | 'mitigate' | 'unknown'>(),
});



export type QualityGraphType = typeof QualityGraphState.State;

// --- NODE FUNCTIONS ---

/**
 * Node 1: Quality Intent Classification (FAST REGEX)
 */
async function classifyIntent(state: QualityGraphType) {
    logger.info(`[QualityGraph] Classifying intent using Regex...`);
    
    // In V3, we extract the latest message content if available
    const lastMessage = state.messages[state.messages.length - 1];
    const userPrompt = String(lastMessage?.content || "").toLowerCase();

    // High-speed Regex Routing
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

import { watchmanOrchestrator } from '../quality/watchman-orchestrator';
import { auditorOrchestrator } from '../quality/auditor-orchestrator';

/**
 * Node 2: Resource Gathering (PARALLEL SUB-AGENTS)
 */
async function gatherEvidence(state: QualityGraphType) {
    logger.info(`[QualityGraph] Invoking specialized sub-orchestrators for intent: ${state.intent}`);
    const results: Record<string, any> = {};
    const trails: string[] = [];
    
    // Find request textual content for sub-agents
    const lastMessage = state.messages.find(m => m instanceof HumanMessage);
    const requestText = String(lastMessage?.content || "");

    const tasks: Promise<void>[] = [];

    // Parallel execution of structural and business rule agents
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

    // Await all evidence gathering concurrently
    await Promise.all(tasks);

    return { 
        results, 
        auditTrail: trails.length > 0 ? trails : [`Processed general ${state.intent} request.`] 
    };
}

/**
 * Node 3: Synthesis & Action (REASONING TIER)
 */
async function synthesis(state: QualityGraphType) {
    logger.info(`[QualityGraph] Synthesizing final quality assessment...`);
    
    const model = getLangChainModel('reasoning');
    if (!model) throw new Error("LangChain model initialization failed");

    // Construct high-density context for reasoning model
    const contextStr = JSON.stringify(state.results, null, 2);

    const response = await model.invoke([
        new SystemMessage(`
            You are the Helix OS Quality Synthesis Agent.
            Your goal is to provide a "Fit-for-Purpose" assessment based on the provided quality telemetry.
            
            STRUCTURE:
            1. Unified Assessment (Single sentence summary)
            2. Key Risks (Bullet points from Auditor/Watchman data)
            3. Action Recommendation
        `),
        new HumanMessage(`QUALITY DATA: ${contextStr}`)
    ]);

    return { 
        finalResponse: String(response.content) || "Quality assessment complete.",
        messages: [response],
        auditTrail: ["Final synthesis complete."]
    };
}

// --- GRAPH COMPILATION ---

const workflow = new StateGraph(QualityGraphState)
    .addNode("classifyIntent", classifyIntent)
    .addNode("gatherEvidence", gatherEvidence)
    .addNode("synthesis", synthesis)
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
    };

    const result = await qualityGraph.invoke(input, { configurable: { thread_id: threadId } });
    
    // Optional: Log to audit service
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "QUALITY_GRAPH_EXECUTION",
        decisions: Object.keys(result.results).map(k => `${k}: ${JSON.stringify(result.results[k])}`),
        status: "COMPLETED",
        timing: 0, // Placeholder
        metadata: { threadId }
    } as any);

    return result;
}


