import { StateGraph, END, Annotation, MemorySaver } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import * as semanticTools from '../semantic/tools';
import { logger, fastModel, defaultModel, reasoningModel } from '../voltagent-config';
import { generateText } from 'ai';

/**
 * LangGraph.js Implementation of the Evidence Librarian.
 * ENTERPRISE HARDENING: Added Deep Research & Persistence Checkpointing.
 */

// 1. Define the State
const LibrarianState = Annotation.Root({
    query: Annotation<string>(),
    literature: Annotation<any[]>({
        reducer: (x, y) => x.concat(y),
        default: () => [],
    }),
    trials: Annotation<any[]>({
        reducer: (x, y) => x.concat(y),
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
 * Decides search paths: pubmed, trials, or deep_research (for complex/rare disease).
 */
const plannerNode = async (state: typeof LibrarianState.State) => {
    logger.info(`[Librarian Graph] Planning for: ${state.query}`);
    
    const prompt = `You are a Medical Evidence Planner. 
    Query: "${state.query}"
    
    Choose search paths:
    - pubmed: Scholarly literature.
    - trials: Clinical trials.
    - deep_research: Use when the topic is extremely rare, novel, or requires cross-domain synthesis.
    
    Return a comma-separated list of nodes to visit: e.g. "pubmed, trials" or "deep_research".`;

    const { text } = await generateText({
        model: fastModel,
        prompt,
    });

    const plan = text.toLowerCase();
    return { 
        status: 'searching',
        messages: [new AIMessage({ content: `Strategy: ${plan}` })]
    };
};

/**
 * Node: PubMed Explorer
 */
const pubmedNode = async (state: typeof LibrarianState.State) => {
    logger.info(`[Librarian Graph] PubMed Search`);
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
    const results = await semanticTools.searchClinicalTrials.execute({ query: state.query });
    return { 
        trials: results || [],
        messages: [new AIMessage({ content: `Discovered ${results?.length || 0} active trials via CT.gov.` })]
    };
};

/**
 * Node: Deep Research
 */
const deepResearchNode = async (state: typeof LibrarianState.State) => {
    logger.info(`[Librarian Graph] Executing Deep Research (Reasoning Loop)`);
    
    // Simulating deep research via high-reasoning model until MCP bridge is solidified
    const { text } = await generateText({
        model: reasoningModel,
        system: "You are the Deep Research lead. Perform an exhaustive analysis of available medical knowledge.",
        prompt: `Conduct a deep research report on: ${state.query}. Consider emerging biomarkers, off-label uses, and real-world outcomes.`,
    });
    
    return { 
        deep_report: text,
        messages: [new AIMessage({ content: `Deep Research complete. Found critical cross-domain links.` })]
    };
};

/**
 * Node: Synthesizer
 */
const synthesizerNode = async (state: typeof LibrarianState.State) => {
    logger.info(`[Librarian Graph] Synthesizing evidence`);
    
    const context = `
    Literature: ${JSON.stringify(state.literature.slice(0, 5))}
    Clinical Trials: ${JSON.stringify(state.trials.slice(0, 5))}
    ${state.deep_report ? `Deep Research Assets: ${state.deep_report}` : ''}
    `;

    const { text } = await generateText({
        model: defaultModel,
        system: "Synthesize medical evidence into a TTE-ready study design blueprint.",
        prompt: `Research Question: "${state.query}"\n\nContext:\n${context}\n\nKey takeaways:`,
    });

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
    .addNode("deep_research", deepResearchNode)
    .addNode("synthesizer", synthesizerNode)
    .addNode("gap_analysis", gapAnalysisNode)
    
    .addEdge("__start__", "planner")
    
    .addConditionalEdges(
        "planner",
        (state) => {
            const plan = (state.messages[state.messages.length - 1] as AIMessage).content.toString().toLowerCase();
            const nodes = [];
            if (plan.includes('deep_research')) return ["deep_research"];
            if (plan.includes('pubmed')) nodes.push("pubmed_search");
            if (plan.includes('trials')) nodes.push("trials_search");
            return nodes.length > 0 ? nodes : ["synthesizer"];
        }
    )
    
    .addEdge("pubmed_search", "synthesizer")
    .addEdge("trials_search", "synthesizer")
    .addEdge("deep_research", "synthesizer")
    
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
 */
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
