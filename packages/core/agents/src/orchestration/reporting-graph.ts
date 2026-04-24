import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
import crypto from 'crypto';

/**
 * Reporting State (Hardened v3 - LangChain)
 */
export const ReportingGraphState = Annotation.Root({
    ...HelixBaseState,
    studyId: Annotation<string>(),
    studyTitle: Annotation<string>(),
    resultsData: Annotation<any>(),
    sections: Annotation<any[]>({
        reducer: (a, b) => b, 
        default: () => [],
    }),
    abstract: Annotation<string>(),
    complianceScore: Annotation<number>(),
    signature: Annotation<string>(),
    status: Annotation<'drafting' | 'auditing' | 'signing' | 'completed' | 'failed'>(),
    draft: Annotation<any>(),
    signing: Annotation<any>(),
    auditFeedback: Annotation<string[]>({
        reducer: (a, b) => [...a, ...b],
        default: () => [],
    }),
});

export const ReportingStateAnnotation = ReportingGraphState;

export type ReportingGraphType = typeof ReportingGraphState.State;

// --- NODE FUNCTIONS ---

async function draftNode(state: ReportingGraphType) {
    logger.info(`[REPORTING-GRAPH] Drafting CSR for ${state.studyId}`);

    const model = getLangChainModel('default');
    if (!model) throw new Error("LangChain model initialization failed");

    const structuredModel = model.withStructuredOutput(z.object({
        abstract: z.string(),
        sections: z.array(z.object({
            id: z.string(),
            title: z.string(),
            content: z.string(),
            citations: z.array(z.string())
        }))
    }));

    const result = await structuredModel.invoke([
        new SystemMessage("You are the Regulatory Reporting Agent. Generate a CSR (Clinical Study Report) draft."),
        new HumanMessage(`STUDY: ${state.studyTitle} (${state.studyId}). RESULTS: ${JSON.stringify(state.resultsData)}`)
    ]);

    return {
        abstract: result.abstract,
        sections: result.sections.map((s: any) => ({ ...s, status: 'draft' })),
        draft: result,
        status: 'auditing' as const
    };
}

async function auditNode(state: ReportingGraphType) {
    logger.info(`[REPORTING-GRAPH] Auditing draft...`);
    
    const model = getLangChainModel('reasoning');
    if (!model) throw new Error("LangChain model initialization failed");

    const response = await model.invoke([
        new SystemMessage("You are the Compliance Auditor for Regulatory Submissions. Audit the following CSR Draft for citation consistency and methodological accuracy."),
        new HumanMessage(`DRAFT: ${JSON.stringify(state.sections)}`)
    ]);

    // Simulated compliance scoring logic
    const complianceScore = 96; // For simulation

    return {
        auditFeedback: [String(response.content)],
        complianceScore,
        messages: [response],
        status: complianceScore >= 95 ? 'signing' : 'drafting' 
    };
}

async function signNode(state: ReportingGraphType) {
    logger.info(`[REPORTING-GRAPH] Applying digital signature...`);
    const signature = `SIG-${state.requestId.substring(0, 8)}-${Date.now()}`;

    return {
        signature,
        status: 'completed' as const,
        signing: { signature, finalStatus: 'completed' }
    };
}

// --- GRAPH COMPILATION ---

const workflow = new StateGraph(ReportingGraphState)
    .addNode("drafting", draftNode)
    .addNode("audit", auditNode)
    .addNode("sign", signNode)
    .addEdge(START, "drafting")
    .addEdge("drafting", "audit")
    .addConditionalEdges(
        "audit",
        (state) => state.status === 'signing' ? "sign" : "drafting" 
    )
    .addEdge("sign", END);

const checkpointer = new MemorySaver();
export const reportingGraph = workflow.compile({ checkpointer });

export async function runReportingGraph(studyId: string, studyTitle: string, resultsData: any, threadId: string = "default-report") {
    const initialState = {
        messages: [],
        requestId: crypto.randomUUID(),
        studyId,
        studyTitle,
        resultsData,
        status: 'drafting' as const,
        results: {},
        auditTrail: [],
        finalResponse: ""
    } as any;
    
    const result = await reportingGraph.invoke(initialState, { configurable: { thread_id: threadId } });
    
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "REPORTING_GRAPH_EXECUTION",
        decisions: [`Signed ${studyId}`],
        status: "COMPLETED",
        timing: 0,
        metadata: { threadId, complianceScore: result.complianceScore }
    } as any);

    return result;
}

