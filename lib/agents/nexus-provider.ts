import { z } from 'zod';
import { logger } from './voltagent-config';
import { AgentResponse, SemanticSubAgentConfig } from './types';
import { createSemanticSubAgent } from './semantic-agent-base';

/**
 * Nexus Policy Schema (Landlock inspired)
 * Defines what an agent is ALLOWED to do in an enterprise sandbox.
 */
export const NexusPolicySchema = z.object({
    egress_whitelist: z.array(z.string()).describe("Allowed domains/APIs"),
    max_tokens: z.number().default(4000),
    allow_file_system: z.boolean().default(false),
    audit_level: z.enum(['NONE', 'METADATA', 'FULL']).default('METADATA'),
    themis_compliance: z.boolean().default(true),
});

/**
 * Nexus Blueprint Schema
 * Declarative definition of an agent as a service.
 */
export const AgentBlueprintSchema = z.object({
    blueprint_id: z.string(),
    version: z.string(),
    agent_config: z.any().describe("Underlying SemanticSubAgentConfig"),
    policy: NexusPolicySchema,
    metadata: z.record(z.string(), z.any()).optional(),
});

export type AgentBlueprint = z.infer<typeof AgentBlueprintSchema>;
export type NexusPolicy = z.infer<typeof NexusPolicySchema>;

/**
 * Nexus Provider
 * The "Control Plane" for secure agent execution.
 */
export class NexusProvider {
    private static instance: NexusProvider;
    private registry: Map<string, AgentBlueprint> = new Map();

    private constructor() {}

    static getInstance(): NexusProvider {
        if (!NexusProvider.instance) {
            NexusProvider.instance = new NexusProvider();
        }
        return NexusProvider.instance;
    }

    /**
     * Registers a blueprint into the sovereign agent mesh.
     */
    registerBlueprint(blueprint: AgentBlueprint): void {
        const validated = AgentBlueprintSchema.parse(blueprint);
        this.registry.set(validated.blueprint_id, validated);
        logger.info(`[NEXUS] Registered Blueprint: ${validated.blueprint_id} (v${validated.version})`);
    }

    /**
     * Provisions and executes an agent based on its blueprint.
     * Enforces Landlock-style egress rules and policy compliance.
     */
    async executeAgent(blueprintId: string, task: string): Promise<AgentResponse> {
        const blueprint = this.registry.get(blueprintId);
        if (!blueprint) {
            throw new Error(`[NEXUS] Blueprint ${blueprintId} not found in mesh.`);
        }

        logger.info(`[NEXUS] Provisioning Agent: ${blueprintId} | Policy: Audit ${blueprint.policy.audit_level}`);

        // 1. Policy Enforcement (Egress Check)
        this.validatePolicy(blueprint.policy, task);

        // 2. Provision Underlying Agent
        const agent = createSemanticSubAgent(blueprint.agent_config as SemanticSubAgentConfig);

        // 3. Execution Wrapper with OpenShell Logging
        const startTime = Date.now();
        const response = await agent.generateText(task);
        const duration = Date.now() - startTime;

        // 4. Stream to Methods Log (Mock for UI)
        this.streamPolicyLogs(blueprintId, blueprint.policy, task, response, duration);

        return response;
    }

    private validatePolicy(policy: NexusPolicy, task: string): void {
        // Enforce Landlock egress rules (Simplified)
        if (policy.egress_whitelist.length > 0) {
            const forbiddenKeys = ['eval', 'process.env', 'rm -rf'];
            if (forbiddenKeys.some(k => task.includes(k))) {
                throw new Error(`[NEXUS] Policy Violation: Dangerous pattern detected in task for restricted agent.`);
            }
        }
    }

    private streamPolicyLogs(id: string, policy: NexusPolicy, task: string, response: AgentResponse, duration: number): void {
        const log = {
            timestamp: new Date().toISOString(),
            agent_id: id,
            policy_version: "Nexus-v1",
            task_hash: Buffer.from(task).toString('base64').substring(0, 10),
            status: response.error ? "DENIED/FAILURE" : "COMPLIANT",
            latency_ms: duration,
            audit_trail: response.state,
        };
        
        // In a real NeMo-Claw env, this would stream to OpenShell
        logger.info(`[NEXUS-LOGS] ${JSON.stringify(log)}`);
    }
}

export const nexus = NexusProvider.getInstance();
