import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { 
    defaultModel, 
    fastModel, 
    instrumentedGenerateText,
    logger 
} from "@/lib/agents/voltagent-config";
import { platformAgents } from "@/lib/agents/platform-agents";
import { 
    JarvisResponseSchema, 
    JARVIS_SYSTEM_PROMPT,
    type JarvisResponse 
} from "@/lib/agents/jarvis-schema";

/**
 * JARVIS Graph State Definition
 */
export const JarvisStateAnnotation = Annotation.Root({
    query: Annotation<string>(),
    intent: Annotation<'briefing' | 'action' | 'query' | 'unknown'>(),
    targetAgents: Annotation<string[]>(),
    agentResponses: Annotation<Record<string, any>>(),
    finalResponse: Annotation<JarvisResponse | null>(),
});

export type JarvisState = typeof JarvisStateAnnotation.State;

/**
 * Node 1: Router
 * Identifies the user's intent and which sub-agents to invoke.
 */
async function routerNode(state: JarvisState) {
    logger.info(`[JARVIS-GRAPH] Routing query: ${state.query}`);
    
    const result = await instrumentedGenerateText({
        model: fastModel,
        prompt: `CDO Command: "${state.query}". Identify intent and target agents (quality, access, kpi, policy, search, insights, team).`,
        taskName: 'jarvis-routing',
        output: 'object',
        schema: z.object({
            intent: z.enum(['briefing', 'action', 'query', 'unknown']),
            agents: z.array(z.string())
        })
    });

    const data = (result as any).object;
    
    return {
        intent: data.intent,
        targetAgents: data.agents
    };
}

/**
 * Node 2: Dispatcher
 * Parallel execution of identified sub-agents.
 */
async function dispatcherNode(state: JarvisState) {
    const agentsToInvoke = state.targetAgents || [];
    logger.info(`[JARVIS-GRAPH] Dispatching to agents: ${agentsToInvoke.join(', ')}`);
    
    const responses: Record<string, any> = {};
    
    const tasks = agentsToInvoke.map(async (id: string) => {
        const agentKey = id.endsWith('-agent') ? id : `${id}-agent`;
        const agent = (platformAgents as any)[agentKey];
        
        if (!agent) {
            responses[id] = { error: `Agent ${agentKey} not found in registry.` };
            return;
        }
        
        try {
            // Use generatingText interface from the platform orchestrators
            const result = await agent.generateText(state.query);
            responses[id] = result;
        } catch (e) {
            logger.error(`[JARVIS-GRAPH] Agent ${id} failed: ${e}`);
            responses[id] = { error: String(e) };
        }
    });
    
    await Promise.all(tasks);
    
    return {
        agentResponses: responses
    };
}

/**
 * Node 3: Synthesizer
 * Merges agent data into the final Jarvis executive response.
 */
async function synthesizerNode(state: JarvisState) {
    logger.info(`[JARVIS-GRAPH] Synthesizing final response…`);
    
    const result = await instrumentedGenerateText({
        model: defaultModel,
        prompt: `${JARVIS_SYSTEM_PROMPT}\n\nUSER REQUEST: "${state.query}"\nAGENT DATA: ${JSON.stringify(state.agentResponses)}\n\nSynthesize into an executive briefing.`,
        taskName: 'jarvis-synthesis',
        output: 'object',
        schema: JarvisResponseSchema
    });

    return {
        finalResponse: (result as any).object
    };
}

/**
 * JARVIS LangGraph Definition
 */
const workflow = new StateGraph(JarvisStateAnnotation)
    .addNode("router", routerNode)
    .addNode("dispatcher", dispatcherNode)
    .addNode("synthesizer", synthesizerNode)
    
    .addEdge("__start__", "router")
    .addEdge("router", "dispatcher")
    .addEdge("dispatcher", "synthesizer")
    .addEdge("synthesizer", END);

// Compile the graph
export const jarvisGraph = workflow.compile();
