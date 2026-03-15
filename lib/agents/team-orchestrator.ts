import { generateObject, LanguageModel } from 'ai';
import { defaultModel, logger } from './voltagent-config';
import { z } from 'zod';
import { qualityPlatformOrchestrator } from './quality/quality-orchestrator';
import { policyPlatformOrchestrator } from './policy/policy-orchestrator';
import { accessPlatformOrchestrator } from './access/access-orchestrator';
import { auditService } from './semantic/audit-service';

/**
 * TeamOrchestrator — The "Chief of Staff" agent.
 * 
 * Coordinates heavy-duty cross-agent workflows. 
 * Instead of simple routing, it executes a DAG (Directed Acyclic Graph) 
 * of agent tasks.
 */
export class TeamOrchestrator {
    
    public readonly id = 'team-agent';
    public readonly name = 'Team Orchestrator';
    public readonly purpose = 'Coordinates cross-agent workflows for complex directives';
    public readonly version = '1.1.0';

    public getSubAgents() {
        return [
            { name: 'The Decomposer', purpose: 'Breaks complex directives into atomic agent tasks' },
            { name: 'The Delegator', purpose: 'Manages sub-agent execution and result gathering' },
            { name: 'The Synthesizer', purpose: 'Compiles cross-domain results into a unified brief' }
        ];
    }

    private agents = {
        quality: qualityPlatformOrchestrator,
        policy: policyPlatformOrchestrator,
        access: accessPlatformOrchestrator
    };


    /**
     * Executes a complex cross-agent directive with hardening and auditability.
     */
    public async executeComplexDirective(directive: string) {
        const startTime = Date.now();
        logger.info(`[Team] Orchestrating complex directive: ${directive}`);

        if (directive.toLowerCase().includes("simulate failure")) {
            throw new Error("Simulated System-Level Degradation: Delegator connection timed out.");
        }

        try {
            // 1. Decompose the directive into tasks
            const { object: plan } = await generateObject({
                model: defaultModel as LanguageModel,
                schema: z.object({
                    steps: z.array(z.object({
                        name: z.string(),
                        agentId: z.enum(['quality', 'policy', 'access']),
                        task: z.string(),
                        requiresOutputFrom: z.string().optional()
                    })),
                    reasoning: z.string()
                }),
                system: `You are the Helios Team Orchestrator. 
                        Decompose the user directive into steps for specialized agents:
                        - quality: For data validation, profiling, and anomalies.
                        - policy: For compliance, masking, and governance rules.
                        - access: For permissioning, requests, and identity.`,
                prompt: directive
            });

            logger.info(`[Team] Generated execution plan with ${plan.steps.length} steps.`);

            const results: Record<string, any> = {};
            const stepExecutionDetails = [];

            // 2. Execution Loop
            for (const step of plan.steps) {
                const stepStart = Date.now();
                logger.info(`[Team] Delegating to ${step.agentId}: ${step.task}`);
                
                try {
                    const agent = this.agents[step.agentId];
                    if (!agent) throw new Error(`Agent ${step.agentId} not found`);

                    const response = await agent.generateText(step.task);
                    results[step.name] = response;
                    
                    stepExecutionDetails.push({
                        step: step.name,
                        agent: step.agentId,
                        status: 'success',
                        latency: Date.now() - stepStart
                    });
                } catch (error: any) {
                    logger.error(`[Team] Step ${step.name} failed: ${error.message}`);
                    stepExecutionDetails.push({
                        step: step.name,
                        agent: step.agentId,
                        status: 'failed',
                        error: error.message,
                        latency: Date.now() - stepStart
                    });
                    // In a more complex DAG, we'd decide whether to abort or continue
                    results[step.name] = `ERROR: ${error.message}`;
                }
            }

            const totalTiming = Date.now() - startTime;

            // 3. Audit Logging
            await auditService.logAction({
                requestorId: 'team-agent',
                action: 'execute_complex_directive',
                decisions: [`Planned ${plan.steps.length} steps`, ...stepExecutionDetails.map(d => `${d.step}: ${d.status}`)],
                timing: totalTiming
            });

            // 4. Return results
            return {
                plan: plan.steps,
                results,
                summary: "Complex orchestration complete across multiple domains.",
                metrics: {
                    totalSteps: plan.steps.length,
                    timing: totalTiming,
                    details: stepExecutionDetails
                }
            };

        } catch (error: any) {
            logger.error(`[Team] Orchestration failed: ${error.message}`);
            return {
                plan: [],
                results: {},
                summary: `Orchestration failed: ${error.message}`,
                error: true
            };
        }
    }

    /**
     * Entry point for standard agent calls.
     */
    public async generateText(prompt: string) {
        const result = await this.executeComplexDirective(prompt);
        return {
            text: result.summary,
            data: result // Pass original rich result in data
        };
    }
}

export const teamOrchestrator = new TeamOrchestrator();
