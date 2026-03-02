import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SemanticOrchestrator } from '../lib/agents/semantic/semantic-orchestrator';
import { semanticSubAgents } from '../lib/agents/semantic/sub-agents';

// Partial mock for 'ai' package
vi.mock('ai', async (importOriginal) => {
    const actual = await importOriginal() as any;
    return {
        ...actual,
        generateText: vi.fn(async ({ prompt, system }: any) => {
            if (system?.includes('Planner')) {
                return {
                    text: JSON.stringify({
                        tasks: [
                            { agentIntent: 'metadata', objective: 'Analyze metadata' },
                            { agentIntent: 'compliance', objective: 'Check regulatory status' }
                        ],
                        rationale: 'Sequential planning for target trial.'
                    }),
                    toolCalls: []
                };
            }
            if (system?.includes('Master Orchestrator')) {
                return { text: 'Final synthesis report.', toolCalls: [] };
            }
            return { text: 'Generic model output.', toolCalls: [] };
        })
    };
});

/**
 * EASL Orchestrator Unit Test
 */
describe('SemanticOrchestrator Strategic Pipeline', () => {

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should complete the Planning -> Dispatching -> Synthesis loop', async () => {
        const orchestrator = new SemanticOrchestrator();
        const request = "Analyze the clinical feasibility of Asset-X in NSCLC.";

        // Mock sub-agents
        for (const agent of semanticSubAgents) {
            vi.spyOn(agent as any, 'generateText').mockResolvedValue({
                text: `Agent-specific findings from ${agent.name}`,
                state: { iterations: 1, actions: [] }
            });
        }

        const context = await orchestrator.run(request);

        // 1. Planning Verification
        expect(context.plan).toBeDefined();
        expect(context.plan.tasks.length).toBeGreaterThan(0);

        // 2. Dispatching Verification
        expect(Object.keys(context.results).length).toBe(context.plan.tasks.length);
        const firstTaskId = context.plan.tasks[0].id;
        expect(context.results[firstTaskId].output).toContain('Agent-specific findings');

        // 3. Synthesis Verification
        expect(context.finalResponse).toBe('Final synthesis report.');
        expect(context.telemetry.endTime!).toBeGreaterThan(context.telemetry.startTime);

        console.log(`[TEST] Semantic Orchestrator Trace Successful.`);
    }, 15000);
});
