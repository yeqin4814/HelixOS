import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { 
    defaultModel, 
    fastModel, 
    instrumentedGenerateText,
    logger 
} from "@/lib/agents/voltagent-config";
import * as agents from '@/lib/agents/evidence-agents';
import { librarianGraph } from './evidence/librarian-graph';

/**
 * Protocol Orchestrator Graph State
 */
export const ProtocolStateAnnotation = Annotation.Root({
    concept: Annotation<string>(),
    librarianResponse: Annotation<any>(),
    framework: Annotation<any>(),
    scenarios: Annotation<any[]>(),
    finalResponse: Annotation<{
        framework: any;
        scenarios: any[];
        summary: string;
    } | null>(),
});

export type ProtocolState = typeof ProtocolStateAnnotation.State;

/**
 * Node 1: Librarian (Evidence Discovery)
 */
async function librarianNode(state: ProtocolState) {
    logger.info(`[PROTOCOL-GRAPH] Step 1: Discovery for ${state.concept}`);
    const result = await librarianGraph.invoke({ query: state.concept });
    return {
        librarianResponse: result.finalResponse
    };
}

/**
 * Node 2: Researcher (TTE Framework)
 */
async function researcherNode(state: ProtocolState) {
    logger.info(`[PROTOCOL-GRAPH] Step 2: TTE Framework`);
    const enrichedConcept = `${state.concept}. RECENT EVIDENCE: ${state.librarianResponse?.synthesis?.substring(0, 500)}`;
    const framework = await agents.tteFrameworkTool.execute({ concept: enrichedConcept });
    return { framework };
}

/**
 * Node 3: Architect (Scenario Architect)
 */
async function architectNode(state: ProtocolState) {
    logger.info(`[PROTOCOL-GRAPH] Step 3: Scenario Optionality`);
    const scenarios = await agents.scenarioTool.execute(state.framework);
    return { scenarios: scenarios || [] };
}

/**
 * Node 4: Synthesizer
 */
async function synthesizerNode(state: ProtocolState) {
    const summary = `Discovered ${state.librarianResponse?.literatureCount || 0} papers, defined ${state.framework?.studyName || 'N/A'}, and generated ${state.scenarios?.length || 0} scenarios.`;
    return {
        finalResponse: {
            framework: state.framework,
            scenarios: state.scenarios,
            summary
        }
    };
}

/**
 * Protocol Orchestrator LangGraph Definition
 */
const workflow = new StateGraph(ProtocolStateAnnotation)
    .addNode("librarian", librarianNode)
    .addNode("researcher", researcherNode)
    .addNode("architect", architectNode)
    .addNode("synthesizer", synthesizerNode)
    
    .addEdge("__start__", "librarian")
    .addEdge("librarian", "researcher")
    .addEdge("researcher", "architect")
    .addEdge("architect", "synthesizer")
    .addEdge("synthesizer", END);

export const protocolOrchestratorGraph = workflow.compile();
