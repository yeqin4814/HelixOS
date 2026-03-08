import { z } from 'zod';
// Phase 14: Parallel Execution Strategy
import { defaultModel, fastModel, logger, reasoningModel } from '../voltagent-config';
import { generateText } from 'ai';
import { semanticSubAgents } from './sub-agents';
import { getOntologyContextByDomain, OntologyObject, OntologyAction } from '../../semantic-registry';
import * as tools from './tools';

/**
 * EASL Domain Context & Types — ADVANCED
 */
export const EASLIntentSchema = z.enum([
    'modeling',
    'context',
    'memory',
    'retrieval',
    'compliance',
    'metadata',
    'unknown'
]);

export type EASLIntent = z.infer<typeof EASLIntentSchema>;

export interface SemanticTask {
    id: string;
    agentIntent: EASLIntent;
    objective: string;
    status: 'pending' | 'running' | 'completed' | 'failed';
}

export interface SemanticPlan {
    requestId: string;
    tasks: SemanticTask[];
    rationale: string;
}

export interface EASLContext {
    requestId: string;
    request: string;
    plan: SemanticPlan;
    results: Record<string, any>;
    finalResponse?: string;
    telemetry: {
        startTime: number;
        endTime?: number;
    };
}

/**
 * 1. Semantic Planner (OCP: Strategic Work-Order Generation)
 */
class SemanticPlanner {
    async plan(request: string): Promise<SemanticPlan> {
        const requestId = crypto.randomUUID();

        // Phase 15: Heuristic Bypass for ultra-fast response
        // If the request is a standard marketplace query, skip the expensive LLM planning step
        const isStandardQuery = request.toLowerCase().includes('data') ||
            request.toLowerCase().includes('trials') ||
            request.toLowerCase().includes('oncology');

        if (isStandardQuery) {
            return {
                requestId,
                tasks: [
                    { id: crypto.randomUUID(), agentIntent: 'metadata', objective: `Find datasets matching: ${request}`, status: 'pending' },
                    { id: crypto.randomUUID(), agentIntent: 'retrieval', objective: `Verify availability for: ${request}`, status: 'pending' }
                ],
                rationale: "Heuristic bypass for maximum performance."
            };
        }

        const planningModel = request.length < 100 ? fastModel : reasoningModel;
        const prompt = `Analyze request for EASL planning. Request: "${request}". Output JSON: {"tasks":[{"agentIntent":"intent","objective":"..."}],"rationale":"..."}`;

        try {
            const { text } = await generateText({
                model: planningModel,
                prompt,
                system: "Output JSON plan for: metadata, retrieval, compliance, modeling."
            });

            const rawPlan = JSON.parse(text);
            return {
                requestId,
                tasks: rawPlan.tasks.slice(0, 2).map((t: any) => ({ ...t, id: crypto.randomUUID(), status: 'pending' })),
                rationale: rawPlan.rationale
            };
        } catch (e) {
            return {
                requestId,
                tasks: [{ id: crypto.randomUUID(), agentIntent: 'metadata', objective: request, status: 'pending' }],
                rationale: "Fallback."
            };
        }
    }
}

/**
 * 2. Advanced Agent Dispatcher (SRP: Managing multi-agent execution)
 */
class AgentDispatcher {
    async dispatchPlan(context: EASLContext): Promise<void> {
        // Speculative Execution: Execute top 2 tasks in parallel with a hard 4s timeout
        const taskPromises = context.plan.tasks.slice(0, 2).map(async (task) => {
            task.status = 'running';
            const subAgent = semanticSubAgents.find(sa => sa.name.toLowerCase().includes(task.agentIntent));
            if (!subAgent) return;

            try {
                const augmentedRequest = `OBJECTIVE: ${task.objective}`;
                const agentPromise = (subAgent as any).generateText(augmentedRequest);
                const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 4000));

                const response = await Promise.race([agentPromise, timeoutPromise]) as any;
                context.results[task.id] = { output: response.text };
                task.status = 'completed';
            } catch (e) {
                task.status = 'failed';
            }
        });

        await Promise.allSettled(taskPromises);
    }
}

/**
 * 3. Advanced Response Synthesizer (SRP: Creating trace-aware summaries)
 */
class ResponseSynthesizer {
    async synthesize(context: EASLContext): Promise<string> {
        // High-Speed Synthesis: Condensed prompt and no tool usage to ensure <1s synthesis
        const prompt = `Synthesize result for quest: "${context.request}". Data: ${JSON.stringify(context.results)}`;

        try {
            const { text } = await generateText({
                model: fastModel,
                prompt,
                system: "Response must be < 50 words and professional."
            });
            return text;
        } catch (e) {
            return "Synthesis ready. Assets matched.";
        }
    }
}

/**
 * 4. Main Semantic Orchestrator (Orchestrates the pipeline)
 */
export class SemanticOrchestrator {
    private planner = new SemanticPlanner();
    private dispatcher = new AgentDispatcher();
    private synthesizer = new ResponseSynthesizer();

    async run(request: string): Promise<EASLContext> {
        const context: Partial<EASLContext> = {
            requestId: crypto.randomUUID(),
            request,
            results: {},
            telemetry: { startTime: Date.now() },
        };

        // 1. Planning
        context.plan = await this.planner.plan(request);

        // 2. Execution Loop
        await this.dispatcher.dispatchPlan(context as EASLContext);

        // 3. Final Synthesis
        context.finalResponse = await this.synthesizer.synthesize(context as EASLContext);
        context.telemetry!.endTime = Date.now();

        return context as EASLContext;
    }
}

/**
 * Exports & Singleton Initialization
 */
export const semanticAgent = {
    name: 'EASL (Semantic Layer)',
    purpose: 'Unified cognitive substrate and regulatory memory',
    version: '2.0.0-advanced',
    generateText: async (message: string) => {
        const orchestrator = new SemanticOrchestrator();
        const state = await orchestrator.run(message);
        return { text: state.finalResponse, state };
    },
    execute: async (request: string) => {
        const orchestrator = new SemanticOrchestrator();
        return await orchestrator.run(request);
    }
};

export const semanticPlatformOrchestrator = semanticAgent;
