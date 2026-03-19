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
 * Node 1: Quality Intent Classification
 */
async function classifyIntent(state: QualityGraphType) {
    logger.info(`[QualityGraph] Classifying intent using LangChain...`);
    
    // In V3, we extract the latest message content if available
    const lastMessage = state.messages[state.messages.length - 1];
    const userPrompt = lastMessage?.content || "";

    const model = getLangChainModel('fast');
    if (!model) throw new Error("LangChain model initialization failed");

    const response = await model.invoke([
        new SystemMessage("You are the Helix OS Quality Router. Categories: audit, kpi, mitigate. Respond with ONLY the category name."),
        new HumanMessage(String(userPrompt))
    ]);

    const intentText = String(response.content).toLowerCase();
    const intent: QualityGraphType['intent'] = intentText.includes('audit') ? 'audit' 
                 : intentText.includes('kpi') ? 'kpi'
                 : intentText.includes('mitigate') ? 'mitigate'
                 : 'unknown';

    return { 
        intent,
        messages: [response] // Keep tracking the routing thought
    };
}

import { watchmanOrchestrator } from '../quality/watchman-orchestrator';
import { auditorOrchestrator } from '../quality/auditor-orchestrator';

/**
 * Node 2: Resource Gathering (Sub-Agent Integration)
 */
async function gatherEvidence(state: QualityGraphType) {
    logger.info(`[QualityGraph] Invoking specialized sub-orchestrators for intent: ${state.intent}`);
    const results: Record<string, any> = {};
    const trails: string[] = [];
    
    // Find request textual content for sub-agents
    const lastMessage = state.messages.find(m => m instanceof HumanMessage);
    const requestText = String(lastMessage?.content || "");

    if (state.intent === 'kpi' || state.intent === 'audit') {
        const auditRes = await (auditorOrchestrator as any).generateText(requestText);
        results.audit = auditRes.state;
        trails.push(`Auditor executed: Score ${auditRes.state.score}%`);
    }

    if (state.intent === 'mitigate' || state.intent === 'audit') {
        // Find table name in request or default
        const tableName = requestText.match(/table\s+['"]?(\w+)['"]?/i)?.[1] || 'PATIENT_CORE';
        const watchmanRes = await watchmanOrchestrator.execute(tableName);
        results.watchman = watchmanRes;
        trails.push(`Watchman scanned ${tableName}: ${watchmanRes.status}`);
    }

    return { 
        results, 
        auditTrail: trails.length > 0 ? trails : [`Processed general ${state.intent} request.`] 
    };
}

/**
 * Node 3: Synthesis & Action
 */
async function synthesis(state: QualityGraphType) {
    logger.info(`[QualityGraph] Synthesizing quality response...`);
    
    const model = getLangChainModel('default');
    if (!model) throw new Error("LangChain model initialization failed");

    const response = await model.invoke([
        new SystemMessage("You are an expert Helix Quality Analyst."),
        new HumanMessage(`Context: ${JSON.stringify(state.results)}. Please summarize findings.`)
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


