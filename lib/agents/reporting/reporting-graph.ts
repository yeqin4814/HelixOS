import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { 
    defaultModel, 
    reasoningModel, 
    instrumentedGenerateText,
    logger 
} from "@/lib/agents/voltagent-config";

/**
 * Reporting Center Graph State
 */
export const ReportingStateAnnotation = Annotation.Root({
    studyId: Annotation<string>(),
    studyTitle: Annotation<string>(),
    results: Annotation<any>(),
    draft: Annotation<{
        abstract: string;
        sections: any[];
    } | null>(),
    audit: Annotation<{
        feedback: string;
        complianceScore: number;
        status: 'signing' | 're-drafting' | string;
    } | null>(),
    signing: Annotation<{
        signature: string;
        finalStatus: string;
    } | null>(),
});

export type ReportingState = typeof ReportingStateAnnotation.State;

/**
 * Node 1: Drafter
 */
async function drafterNode(state: ReportingState) {
    logger.info(`[REPORTING-GRAPH] Drafting CSR for Study: ${state.studyId}`);
    
    const result = await instrumentedGenerateText({
        model: defaultModel,
        prompt: `Generate a Clinical Study Report (CSR) draft for Study: ${state.studyTitle} (${state.studyId}). Results: ${JSON.stringify(state.results)}`,
        taskName: 'reporting-drafting',
        output: 'object',
        schema: z.object({
            abstract: z.string(),
            sections: z.array(z.object({
                id: z.string(),
                title: z.string(),
                content: z.string(),
                citations: z.array(z.string()),
                status: z.literal('draft')
            }))
        })
    });

    return {
        draft: (result as any).object
    };
}

/**
 * Node 2: Auditor
 */
async function auditorNode(state: ReportingState) {
    logger.info(`[REPORTING-GRAPH] Auditing CSR draft...`);
    
    const result = await instrumentedGenerateText({
        model: reasoningModel,
        prompt: `Audit the following CSR Draft for regulatory compliance and citation accuracy: ${JSON.stringify(state.draft?.sections)}`,
        taskName: 'reporting-audit',
        output: 'object',
        schema: z.object({
            feedback: z.string(),
            complianceScore: z.number(),
            status: z.enum(['signing', 're-drafting'])
        })
    });

    return {
        audit: (result as any).object
    };
}

/**
 * Node 3: Signer
 */
async function signerNode(state: ReportingState) {
    logger.info(`[REPORTING-GRAPH] Digital signing process...`);
    
    if (state.audit?.status !== 'signing') {
        return {
            signing: { signature: '', finalStatus: 'failed' }
        };
    }
    
    const signature = `SIG-${state.studyId.substring(0, 8)}-${Date.now()}`;
    return {
        signing: { signature, finalStatus: 'completed' }
    };
}

/**
 * Reporting Center LangGraph Definition
 */
const workflow = new StateGraph(ReportingStateAnnotation)
    .addNode("drafter", drafterNode)
    .addNode("auditor", auditorNode)
    .addNode("signer", signerNode)
    
    .addEdge("__start__", "drafter")
    .addEdge("drafter", "auditor")
    .addEdge("auditor", "signer")
    .addEdge("signer", END);

export const reportingGraph = workflow.compile();

/**
 * Helper to run the Reporting draft graph
 */
export async function runReportingGraph(studyId: string, studyTitle: string, results: any, threadId?: string) {
    return await reportingGraph.invoke(
        { studyId, studyTitle, results, draft: null, audit: null, signing: null },
        { configurable: { thread_id: threadId || 'default-report' } }
    );
}
