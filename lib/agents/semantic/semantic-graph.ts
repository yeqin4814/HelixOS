import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { 
    defaultModel, 
    reasoningModel,
    fastModel, 
    instrumentedGenerateText,
    logger 
} from "@/lib/agents/voltagent-config";
import { semanticSubAgents } from "./sub-agents";

/**
 * Semantic Center Graph State
 */
export const SemanticStateAnnotation = Annotation.Root({
    query: Annotation<string>(),
    tasks: Annotation<any[]>(),
    rationale: Annotation<string>(),
    results: Annotation<Record<string, string>>(),
    finalResponse: Annotation<{
        plan: any;
        results: any;
        summary: string;
    } | null>(),
});

export type SemanticState = typeof SemanticStateAnnotation.State;

/**
 * Node 1: Planner
 */
async function plannerNode(state: SemanticState) {
    logger.info(`[SEMANTIC-GRAPH] Planning for: ${state.query}`);
    
    const result = await instrumentedGenerateText({
        model: reasoningModel,
        prompt: `Decompose into EASL tasks: "${state.query}"`,
        taskName: 'semantic-planning',
        output: 'object',
        schema: z.object({
            tasks: z.array(z.object({
                agentIntent: z.string(),
                objective: z.string()
            })),
            rationale: z.string()
        })
    });

    const data = (result as any).object;
    return {
        tasks: data.tasks,
        rationale: data.rationale
    };
}

/**
 * Node 2: Executor
 */
async function executorNode(state: SemanticState) {
    const tasks = state.tasks.slice(0, 2);
    const results: Record<string, string> = {};
    
    await Promise.all(tasks.map(async (task: any) => {
        const agent = semanticSubAgents.find(sa => sa.name.toLowerCase().includes(task.agentIntent.toLowerCase()));
        if (!agent) return;
        
        const message = await instrumentedGenerateText({
            model: fastModel,
            prompt: `You are the ${agent.name}. Task: ${task.objective}.`,
            taskName: `semantic-subtask-${task.agentIntent}`
        });
        results[task.agentIntent] = (message as any).text;
    }));
    
    return { results };
}

/**
 * Node 3: Synthesizer
 */
async function synthesizerNode(state: SemanticState) {
    logger.info(`[SEMANTIC-GRAPH] Synthesizing semantic results...`);
    
    const result = await instrumentedGenerateText({
        model: fastModel,
        prompt: `Query: ${state.query}. Results: ${JSON.stringify(state.results)}. Provide a concise < 25 word synthesis.`,
        taskName: 'semantic-synthesis'
    });

    return {
        finalResponse: {
            plan: { tasks: state.tasks, rationale: state.rationale },
            results: state.results,
            summary: (result as any).text
        }
    };
}

/**
 * Semantic Center LangGraph Definition
 */
const workflow = new StateGraph(SemanticStateAnnotation)
    .addNode("planner", plannerNode)
    .addNode("executor", executorNode)
    .addNode("synthesizer", synthesizerNode)
    
    .addEdge("__start__", "planner")
    .addEdge("planner", "executor")
    .addEdge("executor", "synthesizer")
    .addEdge("synthesizer", END);

export const semanticGraph = workflow.compile();
