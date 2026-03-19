import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage } from "@langchain/core/messages";
import { runLibrarianGraph } from './discovery/librarian-graph';
import * as agents from './evidence-agents';
import { logger } from './voltagent-config';

/**
 * Protocol Orchestrator Graph
 * Coordinates the full transition from research concept to multi-path scenarios.
 */

// 1. Define State
const ProtocolState = Annotation.Root({
    concept: Annotation<string>(),
    literature: Annotation<any[]>({ reducer: (a, b) => b ?? a, default: () => [] }),
    trials: Annotation<any[]>({ reducer: (a, b) => b ?? a, default: () => [] }),
    tteFramework: Annotation<any>({ reducer: (a, b) => b ?? a }),
    scenarios: Annotation<any[]>({ reducer: (a, b) => b ?? a, default: () => [] }),
    messages: Annotation<BaseMessage[]>({ reducer: (x, y) => x.concat(y), default: () => [] }),
    status: Annotation<string>({ reducer: (a, b) => b ?? a, default: () => 'idle' }),
});

// 2. Define Nodes

/**
 * Node: Librarian
 * Runs the sub-graph for evidence discovery.
 */
const librarianNode = async (state: typeof ProtocolState.State) => {
    logger.info(`[Protocol Graph] Step 1: Evidence Discovery for ${state.concept}`);
    
    // Call the already implemented LangGraph Librarian
    const result = await runLibrarianGraph(state.concept);
    
    return {
        literature: (result.state as any).literature || [],
        trials: (result.state as any).trials || [],
        messages: [new AIMessage({ content: `Discovered evidence: ${result.text.substring(0, 100)}...` })]
    };
};

/**
 * Node: Researcher
 * Generates the TTE Framework.
 */
const researcherNode = async (state: typeof ProtocolState.State) => {
    logger.info(`[Protocol Graph] Step 2: TTE Framework Definition`);
    
    // Add literature context to the concept to make it "multi-hop"
    const enrichedConcept = `${state.concept}. RECENT EVIDENCE: ${JSON.stringify(state.literature.slice(0, 3))}`;
    
    // Call the existing tool from evidence-agents
    const framework = await agents.tteFrameworkTool.execute({ concept: enrichedConcept });
    
    return {
        tteFramework: framework,
        messages: [new AIMessage({ content: `Defined TTE Framework: ${framework.studyName}` })]
    };
};

/**
 * Node: Scenario Architect
 * Generates the protocol scenarios.
 */
const architectNode = async (state: typeof ProtocolState.State) => {
    logger.info(`[Protocol Graph] Step 3: Scenario Optionality`);
    
    // Call the existing tool
    const scenarios = await agents.scenarioTool.execute(state.tteFramework);
    
    return {
        scenarios: scenarios || [],
        status: 'completed',
        messages: [new AIMessage({ content: `Generated ${scenarios?.length || 0} protocol scenarios.` })]
    };
};

// 3. Define the Workflow
const workflow = new StateGraph(ProtocolState)
    .addNode("librarian", librarianNode)
    .addNode("researcher", researcherNode)
    .addNode("architect", architectNode)
    
    .addEdge("__start__", "librarian")
    .addEdge("librarian", "researcher")
    .addEdge("researcher", "architect")
    .addEdge("architect", END);

// 4. Compile and Export
export const protocolOrchestratorGraph = workflow.compile();

/**
 * Integration helper
 */
export async function runProtocolOrchestrator(concept: string) {
    const initialState = {
        concept,
        messages: [new HumanMessage(concept)],
    };
    
    const finalState = await protocolOrchestratorGraph.invoke(initialState);
    return {
        finalState,
        summary: `Discovered ${finalState.literature.length} papers, defined ${finalState.tteFramework.studyName}, and generated ${finalState.scenarios.length} scenarios.`
    };
}
