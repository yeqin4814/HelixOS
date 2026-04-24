import { StateGraph, END, START, MemorySaver, Annotation } from "@langchain/langgraph";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { z } from 'zod';
import { getLangChainModel, logger } from '../voltagent-config';
import { HelixBaseState } from './helix-state';
import { auditService } from '../semantic/audit-service';
// import { platformAgents } from '../platform-agents';
import crypto from 'crypto';
/**
 * Team Orchestration State (Hardened v3 - LangChain)
 */
export const TeamGraphState = Annotation.Root(Object.assign(Object.assign({}, HelixBaseState), { directive: Annotation(), missionId: Annotation({
        reducer: (a, b) => b,
        default: () => crypto.randomUUID(),
    }), plan: Annotation({
        reducer: (a, b) => b,
        default: () => [],
    }), summary: Annotation(), metrics: Annotation() }));
// --- NODE FUNCTIONS ---
async function decomposeNode(state) {
    logger.info(`[TEAM-GRAPH] Decomposing directive: ${state.directive}`);
    const model = getLangChainModel('default');
    if (!model)
        throw new Error("LangChain model initialization failed");
    const structuredModel = model.withStructuredOutput(z.object({
        steps: z.array(z.object({
            id: z.string(),
            agentId: z.enum(['quality', 'policy', 'access', 'kpi', 'search', 'insights']),
            task: z.string(),
            dependsOn: z.array(z.string()).optional()
        })),
        reasoning: z.string()
    }));
    const result = await structuredModel.invoke([
        new SystemMessage("You are the Team Orchestrator. Decompose directives into parallelizable agent tasks."),
        new HumanMessage(state.directive)
    ]);
    return {
        plan: result.steps,
        summary: `Planned ${result.steps.length} steps.`
    };
}
async function executeNode(state) {
    logger.info(`[TEAM-GRAPH] Executing plan...`);
    const startTime = Date.now();
    const independentTasks = state.plan.filter(s => !s.dependsOn || s.dependsOn.length === 0);
    const dependentTasks = state.plan.filter(s => s.dependsOn && s.dependsOn.length > 0);
    const execResults = {};
    const { platformAgents } = require('../platform-agents');
    // Parallel execution for independent tasks
    const independentResults = await Promise.all(independentTasks.map(async (step) => {
        const agent = platformAgents[`${step.agentId}-agent`];
        if (!agent)
            return { [step.id]: "Agent not found" };
        try {
            const resp = await agent.generateText(step.task);
            return { [step.id]: resp };
        }
        catch (e) {
            return { [step.id]: `Error: ${e}` };
        }
    }));
    independentResults.forEach(r => Object.assign(execResults, r));
    // Sequential execution for dependent tasks
    for (const step of dependentTasks) {
        const agent = platformAgents[`${step.agentId}-agent`];
        if (!agent) {
            execResults[step.id] = "Agent not found";
            continue;
        }
        try {
            const resp = await agent.generateText(`${step.task} | Context: ${JSON.stringify(execResults)}`);
            execResults[step.id] = resp;
        }
        catch (e) {
            execResults[step.id] = `Error: ${e}`;
        }
    }
    return {
        results: execResults,
        metrics: {
            latency: Date.now() - startTime,
            stepCount: state.plan.length
        }
    };
}
async function synthesizeNode(state) {
    const model = getLangChainModel('default');
    if (!model)
        throw new Error("LangChain model initialization failed");
    const structuredModel = model.withStructuredOutput(z.object({
        executiveSummary: z.string()
    }));
    const result = await structuredModel.invoke([
        new SystemMessage("Synthesize final executive summary based on the directives and agent results."),
        new HumanMessage(`DIRECTIVE: ${state.directive}. RESULTS: ${JSON.stringify(state.results)}`)
    ]);
    return {
        summary: result.executiveSummary,
        finalResponse: result.executiveSummary
    };
}
async function collectFindingsNode(state) {
    logger.info(`[TEAM-GRAPH] Persisting findings for mission: ${state.missionId}`);
    const { collectFindings } = await import('../tools/unified-brain');
    // Process all results looking for structured markers
    for (const [key, value] of Object.entries(state.results)) {
        const text = typeof value === 'string' ? value : ((value === null || value === void 0 ? void 0 : value.text) || '');
        if (text.includes('[FINDING]') || text.includes('[OBJECTIVE]')) {
            try {
                if (collectFindings && typeof collectFindings.execute === 'function') {
                    await collectFindings.execute({ text, missionId: state.missionId }, {});
                    logger.debug(`[TEAM-GRAPH] Successfully collected findings from step: ${key}`);
                }
            }
            catch (e) {
                logger.error(`[TEAM-GRAPH] Automated findings collection failed for step ${key}: ${e}`);
            }
        }
    }
    return {
        metrics: Object.assign(Object.assign({}, state.metrics), { findingsPersisted: true })
    };
}
// --- GRAPH COMPILATION ---
const workflow = new StateGraph(TeamGraphState)
    .addNode("decompose", decomposeNode)
    .addNode("execute", executeNode)
    .addNode("collect", collectFindingsNode)
    .addNode("synthesize", synthesizeNode)
    .addEdge(START, "decompose")
    .addEdge("decompose", "execute")
    .addEdge("execute", "collect")
    .addEdge("collect", "synthesize")
    .addEdge("synthesize", END);
const checkpointer = new MemorySaver();
export const teamGraph = workflow.compile({ checkpointer });
export async function runTeamGraph(directive, threadId = "default-team") {
    var _a, _b;
    const initialState = {
        messages: [],
        requestId: crypto.randomUUID(),
        directive,
        plan: [],
        results: {},
        auditTrail: [],
        finalResponse: ""
    };
    const result = await teamGraph.invoke(initialState, { configurable: { thread_id: threadId } });
    await auditService.logAction({
        requestorId: "SYSTEM",
        action: "TEAM_GRAPH_EXECUTION",
        decisions: [`Executed directive: ${directive}`],
        status: "COMPLETED",
        timing: ((_a = result.metrics) === null || _a === void 0 ? void 0 : _a.latency) || 0,
        metadata: { threadId, stepCount: (_b = result.metrics) === null || _b === void 0 ? void 0 : _b.stepCount }
    });
    return result;
}
//# sourceMappingURL=team-graph.js.map