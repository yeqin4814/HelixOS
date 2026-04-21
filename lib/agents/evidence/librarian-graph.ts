import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { 
    fastModel, 
    defaultModel, 
    instrumentedGenerateText,
    logger 
} from "@/lib/agents/voltagent-config";
import * as semanticTools from '@/lib/agents/semantic/tools';
import * as medicalMcp from '@/lib/agents/tools/medical-mcp';

/**
 * Librarian Evidence Discovery Graph State
 */
export const LibrarianStateAnnotation = Annotation.Root({
    query: Annotation<string>(),
    paths: Annotation<string[]>(),
    literature: Annotation<any[]>(),
    trials: Annotation<any[]>(),
    mcpReport: Annotation<string>(),
    finalResponse: Annotation<{
        synthesis: string;
        literatureCount: number;
        trialsCount: number;
    } | null>(),
});

export type LibrarianState = typeof LibrarianStateAnnotation.State;

/**
 * Node 1: Planner
 */
async function plannerNode(state: LibrarianState) {
    logger.info(`[LIBRARIAN-GRAPH] Planning discovery for: ${state.query}`);
    
    const result = await instrumentedGenerateText({
        model: fastModel,
        prompt: `You are a Medical Evidence Planner. 
        Analyze the query: "${state.query}"
        Select relevant search paths from: pubmed, trials, who_stats, drug_info, medical_mcp.
        Return a comma-separated list.`,
        taskName: 'librarian-planning'
    });

    const text = (result as any).text.toLowerCase();
    const availablePaths = ['pubmed', 'trials', 'who_stats', 'drug_info', 'medical_mcp'];
    const paths = availablePaths.filter(p => text.includes(p));
    
    return {
        paths: paths.length > 0 ? paths : ['pubmed']
    };
}

/**
 * Node 2: PubMed Search
 */
async function pubmedNode(state: LibrarianState) {
    if (!state.paths.includes('pubmed')) return { literature: [] };
    logger.info(`[LIBRARIAN-GRAPH] Searching PubMed...`);
    const results = await semanticTools.pubmedSearch.execute({ query: state.query });
    return { literature: results || [] };
}

/**
 * Node 3: Clinical Trials Search
 */
async function trialsNode(state: LibrarianState) {
    if (!state.paths.includes('trials')) return { trials: [] };
    logger.info(`[LIBRARIAN-GRAPH] Searching ClinicalTrials.gov...`);
    const results = await semanticTools.searchClinicalTrials.execute({ query: state.query });
    return { trials: results || [] };
}

/**
 * Node 4: MCP Deep Research
 */
async function mcpNode(state: LibrarianState) {
    if (!state.paths.includes('medical_mcp')) return { mcpReport: '' };
    logger.info(`[LIBRARIAN-GRAPH] Running MCP Deep Research...`);
    const result = await medicalMcp.medicalSearch!.execute({ query: state.query }) as any;
    return { mcpReport: result.report || result.result || 'No report generated.' };
}

/**
 * Node 5: Synthesizer
 */
async function sanitizerNode(state: LibrarianState) {
    logger.info(`[LIBRARIAN-GRAPH] Synthesizing evidence...`);
    
    const result = await instrumentedGenerateText({
        model: defaultModel,
        prompt: `Synthesize medical evidence for: "${state.query}"
        
        Papers: ${state.literature?.length || 0} discovered.
        Trials: ${state.trials?.length || 0} discovered.
        Deep Assets: ${state.mcpReport ? 'Available' : 'None'}.
        
        Context: ${JSON.stringify(state.literature?.slice(0, 3))}
        
        Provide a Study Design Blueprint.`,
        taskName: 'librarian-synthesis'
    });

    return {
        finalResponse: {
            synthesis: (result as any).text,
            literatureCount: state.literature?.length || 0,
            trialsCount: state.trials?.length || 0
        }
    };
}

/**
 * Librarian LangGraph Definition
 */
const workflow = new StateGraph(LibrarianStateAnnotation)
    .addNode("planner", plannerNode)
    .addNode("pubmed", pubmedNode)
    .addNode("trials", trialsNode)
    .addNode("mcp", mcpNode)
    .addNode("synthesizer", sanitizerNode)
    
    .addEdge("__start__", "planner")
    .addEdge("planner", "pubmed")
    .addEdge("planner", "trials")
    .addEdge("planner", "mcp")
    .addEdge("pubmed", "synthesizer")
    .addEdge("trials", "synthesizer")
    .addEdge("mcp", "synthesizer")
    .addEdge("synthesizer", END);

export const librarianGraph = workflow.compile();

/**
 * Helper to run the Librarian discovery graph
 */
export async function runLibrarianGraph(query: string, threadId?: string) {
    const result = await librarianGraph.invoke(
        { query, literature: [], trials: [], paths: [] },
        { configurable: { thread_id: threadId || 'default' } }
    );
    
    return {
        text: result.finalResponse?.synthesis || "No synthesis generated.",
        metadata: {
            literatureCount: result.finalResponse?.literatureCount || 0,
            trialsCount: result.finalResponse?.trialsCount || 0
        }
    };
}
