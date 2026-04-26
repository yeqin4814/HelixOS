import { StateGraph, END, Annotation, MemorySaver } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage } from "@langchain/core/messages";
import * as semanticTools from '../semantic/tools';
import { logger, fastModel, defaultModel, reasoningModel } from '../voltagent-config';
import { generateText } from 'ai';
import * as medicalMcp from '../tools/medical-mcp';
import * as librarianTools from '../tools/librarian-tools';

/**
 * LangGraph.js Implementation of the Evidence Librarian.
 * ENTERPRISE HARDENING: Added Deep Research & Persistence Checkpointing.
 */

// 1. Define the State
const LibrarianState = Annotation.Root({
    query: Annotation<string>(),
    literature: Annotation<any[]>({
        reducer: (x: any[], y: any[]) => x.concat(y),
        default: () => [],
    }),
    trials: Annotation<any[]>({
        reducer: (x: any[], y: any[]) => x.concat(y),
        default: () => [],
    }),
    assets: Annotation<any[]>({
        reducer: (x: any[], y: any[]) => x.concat(y),
        default: () => [],
    }),
    health_stats: Annotation<any[]>({
        reducer: (x: any[], y: any[]) => x.concat(y),
        default: () => [],
    }),
    drug_details: Annotation<any[]>({
        reducer: (x: any[], y: any[]) => x.concat(y),
        default: () => [],
    }),
    synthesis: Annotation<string>(),
    deep_report: Annotation<string>(),
    messages: Annotation<BaseMessage[]>({
        reducer: (x, y) => x.concat(y),
        default: () => [],
    }),
    status: Annotation<string>(),
});

// 2. Define Nodes

/**
 * Node: Discovery Planner
 * Decides search paths: pubmed, trials, or medical_mcp (for structured data).
 */
const plannerNode = async (state: typeof LibrarianState.State) => {
    logger.info(`[Librarian Graph] Planning for: ${state.query}`);
    
    const prompt = `You are a Medical Evidence Planner. 
    Query: "${state.query}"
    
    Choose search paths:
    - pubmed: Scholarly literature.
    - trials: Clinical trials.
    - who_stats: Global health statistics.
    - drug_info: Detailed drug labeling and safety info (FDA/RxNorm).
    - medical_mcp: Use for deep multi-source research.
    - ingestion: Extract tables/data from provided snippets or documents.
    - data_room: Sync or manage assets in the Data Room vault.
    
    Return a comma-separated list of nodes to visit: e.g. "pubmed, trials" or "ingestion, data_room".`;

    logger.info("[Librarian Graph] Prompt: " + prompt.substring(0, 100));

    try {
        const { text } = await generateText({
            model: fastModel,
            prompt,
        });

        const plan = text.toLowerCase();
        logger.info(`[Librarian Graph] Selected Plan: ${plan}`);
        return { 
            status: 'searching',
            messages: [new AIMessage({ content: `Strategy: ${plan}` })]
        };
    } catch (error) {
        logger.error(`[Librarian Graph] Planner failed: ${error}`);
        return {
            status: 'searching',
            messages: [new AIMessage({ content: "Strategy: medical_mcp" })] // Fallback
        };
    }
};

/**
 * Node: PubMed Explorer
 */
const pubmedNode = async (state: typeof LibrarianState.State) => {
    logger.info(`[Librarian Graph] PubMed Search`);
    if (!semanticTools.pubmedSearch?.execute) throw new Error("pubmedSearch tool not available");
    const results = await semanticTools.pubmedSearch.execute({ query: state.query });
    return { 
        literature: results || [],
        messages: [new AIMessage({ content: `Discovered ${results?.length || 0} papers via PubMed.` })]
    };
};

/**
 * Node: Clinical Trials Explorer
 */
const trialsNode = async (state: typeof LibrarianState.State) => {
    logger.info(`[Librarian Graph] ClinicalTrials Search`);
    if (!semanticTools.searchClinicalTrials?.execute) throw new Error("searchClinicalTrials tool not available");
    const results = await semanticTools.searchClinicalTrials.execute({ query: state.query });
    return { 
        trials: results || [],
        messages: [new AIMessage({ content: `Discovered ${results?.length || 0} active trials via CT.gov.` })]
    };
};

/**
 * Node: Medical MCP Explorer (Consolidated Deep Research)
 */
const medicalMcpNode = async (state: typeof LibrarianState.State) => {
    logger.info(`[Librarian Graph] Medical MCP Deep Research`);
    
    try {
        if (!medicalMcp.medicalSearch?.execute) throw new Error("Medical Search tool not available");
        const result = await medicalMcp.medicalSearch.execute({ query: state.query }) as { result: string };
        return { 
            deep_report: result.result,
            messages: [new AIMessage({ content: `Deep Research via Medical MCP complete.` })]
        };
    } catch (error) {
        logger.error(`Medical MCP node failed: ${error}`);
        return { messages: [new AIMessage({ content: "Medical MCP search unavailable, skipping." })] };
    }
};

/**
 * Node: WHO Statistics Node
 */
const whoStatsNode = async (state: typeof LibrarianState.State) => {
    logger.info(`[Librarian Graph] WHO Stats Retrieval`);
    
    try {
        if (!medicalMcp.getHealthStats?.execute) throw new Error("Health Stats tool not available");
        const result = await medicalMcp.getHealthStats.execute({ 
            indicator: state.query, // Simplification
        });
        return { 
            health_stats: [result],
            messages: [new AIMessage({ content: "WHO global health statistics integrated." })]
        };
    } catch (error) {
        return { messages: [new AIMessage({ content: "WHO stats retrieval failed." })] };
    }
};

/**
 * Node: Drug Details Explorer
 */
const drugDetailsNode = async (state: typeof LibrarianState.State) => {
    logger.info(`[Librarian Graph] Drug Details Retrieval`);
    
    try {
        if (!medicalMcp.getDrugDetailsByLabel?.execute) throw new Error("Drug Details tool not available");
        const result = await medicalMcp.getDrugDetailsByLabel.execute({ 
            drugName: state.query,
        });
        return { 
            drug_details: [result],
            messages: [new AIMessage({ content: `FDA labeling info discovered for ${state.query}.` })]
        };
    } catch (error) {
        logger.error(`Drug details node failed: ${error}`);
        return { messages: [new AIMessage({ content: "Drug labeling search failed/unavailable." })] };
    }
};

/**
 * Node: Ingestion Engine
 */
const ingestionNode = async (state: typeof LibrarianState.State) => {
    logger.info(`[Librarian Graph] Ingestion Engine`);
    if (!librarianTools.extractTables?.execute) throw new Error("extractTables tool not available");
    const results = await (librarianTools.extractTables.execute({ source: state.query }) as any);
    return { 
        assets: results.tables || [],
        messages: [new AIMessage({ content: `Extracted ${results.tables?.length || 0} scientific tables for the Data Room.` })]
    };
};

/**
 * Node: Data Room Sync
 */
const dataRoomSyncNode = async (state: typeof LibrarianState.State) => {
    logger.info(`[Librarian Graph] Data Room Sync`);
    
    // If we have new assets, push them. Otherwise sync.
    if (state.assets.length > 0) {
        for (const asset of state.assets) {
            if (!librarianTools.pushToDataRoom?.execute) throw new Error("pushToDataRoom tool not available");
            await (librarianTools.pushToDataRoom.execute({ asset }) as any);
        }
        return {
            messages: [new AIMessage({ content: `Synchronized ${state.assets.length} new assets to the Data Room singleton.` })]
        };
    }

    if (!librarianTools.syncDataRoom?.execute) throw new Error("syncDataRoom tool not available");
    const results = await (librarianTools.syncDataRoom.execute({ query: state.query }) as any);
    return { 
        assets: results.assets || [],
        messages: [new AIMessage({ content: `Refreshed Data Room view. Found ${results.count || 0} assets.` })]
    };
};

const synthesizerNode = async (state: typeof LibrarianState.State) => {
    logger.info(`[Librarian Graph] Synthesizing evidence`);
    
    const context = `
    Literature: ${JSON.stringify(state.literature.slice(0, 5))}
    Clinical Trials: ${JSON.stringify(state.trials.slice(0, 5))}
    Health Stats: ${JSON.stringify(state.health_stats)}
    Drug Labeling: ${JSON.stringify(state.drug_details)}
    ${state.deep_report ? `Deep Research Assets: ${state.deep_report}` : ''}
    `;

    const { text } = await generateText({
        model: reasoningModel,
        system: "You are the Helix Evidence Synthesizer. Your goal is to synthesize multi-source medical evidence into a TTE-ready study design blueprint. Be precise, avoid hallucinations, and highlight conflicting signals.",
        prompt: `Research Question: "${state.query}"\n\nContext:\n${context}\n\nKey takeaways:`,
    });

    logger.info(`[Librarian Graph] Synthesis complete: ${text.substring(0, 100)}...`);
    return { 
        synthesis: text,
        messages: [new AIMessage({ content: "Full synthesis accomplished." })]
    };
};

/**
 * Node: Gap Analysis
 */
const gapAnalysisNode = async (state: typeof LibrarianState.State) => {
    logger.info(`[Librarian Graph] Evidence Gap Triage`);
    
    const prompt = `Review this synthesis: "${state.synthesis.substring(0, 500)}".
    Are there critical gaps (e.g., missing specific outcomes, dosage info, or cohort definitions)?
    - If yes, provide a specific search query to resolve the gap.
    - If no, return "NO_GAPS".`;

    const { text } = await generateText({
        model: fastModel,
        prompt,
    });

    if (text.includes("NO_GAPS")) {
        return { status: 'completed' };
    }

    return { 
        status: 'searching',
        query: text,
        messages: [new AIMessage({ content: `Identified gap: ${text}. Initiating remedial search.` })]
    };
};

// 3. Define the Graph Workflow
const workflow = new StateGraph(LibrarianState)
    .addNode("planner", plannerNode)
    .addNode("pubmed_search", pubmedNode)
    .addNode("trials_search", trialsNode)
    .addNode("medical_mcp", medicalMcpNode)
    .addNode("who_stats", whoStatsNode)
    .addNode("drug_info", drugDetailsNode)
    .addNode("ingestion", ingestionNode)
    .addNode("data_room", dataRoomSyncNode)
    .addNode("synthesizer", synthesizerNode)
    .addNode("gap_analysis", gapAnalysisNode)
    
    .addEdge("__start__", "planner")
    
    .addConditionalEdges(
        "planner",
        (state) => {
            const lastMessage = state.messages[state.messages.length - 1];
            const plan = lastMessage instanceof AIMessage ? lastMessage.content.toString().toLowerCase() : '';
            const nodes = [];
            if (plan.includes('medical_mcp')) nodes.push("medical_mcp");
            if (plan.includes('who_stats')) nodes.push("who_stats");
            if (plan.includes('drug_info')) nodes.push("drug_info");
            if (plan.includes('pubmed')) nodes.push("pubmed_search");
            if (plan.includes('trials')) nodes.push("trials_search");
            if (plan.includes('ingestion')) nodes.push("ingestion");
            if (plan.includes('data_room')) nodes.push("data_room");
            return nodes.length > 0 ? nodes : ["synthesizer"];
        }
    )
    
    .addEdge("pubmed_search", "synthesizer")
    .addEdge("trials_search", "synthesizer")
    .addEdge("medical_mcp", "synthesizer")
    .addEdge("who_stats", "synthesizer")
    .addEdge("drug_info", "synthesizer")
    .addEdge("ingestion", "data_room")
    .addEdge("data_room", "synthesizer")
    
    .addEdge("synthesizer", "gap_analysis")

    .addConditionalEdges(
        "gap_analysis",
        (state) => {
            if (state.status === 'completed') return END;
            return "planner";
        }
    );

// 4. Persistence Substrate (Hardening)
const checkpointer = new MemorySaver();

// 5. Compile and Export
export const librarianGraph = workflow.compile({ checkpointer });

/**
 * Integration helper for SemanticSubAgent pattern
 * HARDENING: Supports thread_id for state persistence.
 */
export async function runLibrarianGraph(query: string, threadId: string = "default") {
    const config = { configurable: { thread_id: threadId } };
    
    // Check for existing state
    const existingState = await librarianGraph.getState(config);
    
    const initialState = {
        query: existingState.values?.query || query,
        messages: existingState.values?.messages || [new HumanMessage(query)],
        literature: existingState.values?.literature || [],
        trials: existingState.values?.trials || [],
        status: existingState.values?.status || 'idle',
    };
    
    const finalState = await librarianGraph.invoke(initialState, config);
    return {
        text: finalState.synthesis,
        state: {
            literatureCount: finalState.literature.length,
            trialsCount: finalState.trials.length,
            hasDeepReport: !!finalState.deep_report
        }
    };
}
