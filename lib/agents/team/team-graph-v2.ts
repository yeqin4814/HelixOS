import { StateGraph, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { 
    defaultModel, 
    reasoningModel, 
    instrumentedGenerateText,
    logger 
} from "@/lib/agents/voltagent-config";

/**
 * Team Orchestration Graph State
 */
export const TeamStateAnnotation = Annotation.Root({
    directive: Annotation<string>(),
    plan: Annotation<any[]>(),
    results: Annotation<Record<string, any>>(),
    metrics: Annotation<any>(),
    finalResponse: Annotation<{
        plan: any[];
        results: Record<string, any>;
        summary: string;
        metrics: any;
    } | null>(),
});

export type TeamState = typeof TeamStateAnnotation.State;

/**
 * Node 1: Decomposer
 */
async function decomposeNode(state: TeamState) {
    logger.info(`[TEAM-GRAPH] Decomposing directive: ${state.directive}`);
    
    const result = await instrumentedGenerateText({
        model: reasoningModel,
        prompt: `Decompose this directive: "${state.directive}". 
        Return a JSON structure with "steps" matching the schema.`,
        taskName: 'team-decomposition',
        output: 'object',
        schema: z.object({
            steps: z.array(z.object({
                id: z.string(),
                agentId: z.enum(['quality', 'policy', 'access', 'kpi', 'search', 'insights', 'analytics', 'marketplace', 'registry', 'semantic']),
                task: z.string(),
                dependsOn: z.array(z.string()).optional()
            }))
        })
    });

    return { 
        plan: (result as any).object.steps 
    };
}

/**
 * Node 2: Executor
 */
async function executeNode(state: TeamState) {
    const startTime = Date.now();
    const { platformAgents } = await import('@/lib/agents/platform-agents');
    
    const independentTasks = state.plan.filter((s: any) => !s.dependsOn || s.dependsOn.length === 0);
    const dependentTasks = state.plan.filter((s: any) => s.dependsOn && s.dependsOn.length > 0);
    
    const execResults: Record<string, any> = {};

    // Parallel Execution
    const independentResults = await Promise.all(independentTasks.map(async (step: any) => {
        const agent = platformAgents[`${step.agentId}-agent` as keyof typeof platformAgents];
        if (!agent) return { [step.id]: "Agent not found" };
        try {
            const resp = await agent.generateText(step.task);
            return { [step.id]: resp };
        } catch (e) {
            return { [step.id]: `Error: ${e}` };
        }
    }));

    independentResults.forEach(r => Object.assign(execResults, r));

    // Sequential Execution (Dependent)
    for (const step of dependentTasks) {
        const agent = platformAgents[`${step.agentId}-agent` as keyof typeof platformAgents];
        if (!agent) continue;
        try {
            const resp = await agent.generateText(`${step.task} | Context: ${JSON.stringify(execResults)}`);
            execResults[step.id] = resp;
        } catch (e) {
            execResults[step.id] = `Error: ${e}`;
        }
    }

    return { 
        results: execResults,
        metrics: { latency: Date.now() - startTime, stepCount: state.plan.length }
    };
}

/**
 * Node 3: Synthesizer
 */
async function synthesizerNode(state: TeamState) {
    logger.info(`[TEAM-GRAPH] Synthesizing mission outcome...`);
    
    const result = await instrumentedGenerateText({
        model: defaultModel,
        prompt: `Directive: ${state.directive}\nResults: ${JSON.stringify(state.results)}\n\nSynthesize an executive summary of the mission outcomes.`,
        taskName: 'team-synthesis'
    });

    return {
        finalResponse: {
            plan: state.plan,
            results: state.results,
            summary: (result as any).text,
            metrics: state.metrics
        }
    };
}

/**
 * Team Orchestration LangGraph Definition
 */
const workflow = new StateGraph(TeamStateAnnotation)
    .addNode("decompose", decomposeNode)
    .addNode("execute", executeNode)
    .addNode("synthesize", synthesizerNode)
    
    .addEdge("__start__", "decompose")
    .addEdge("decompose", "execute")
    .addEdge("execute", "synthesize")
    .addEdge("synthesize", END);

export const teamGraph = workflow.compile();
