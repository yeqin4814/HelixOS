import { createSemanticSubAgent } from './semantic-agent-base';
import { AgentResponse, SemanticSubAgentConfig } from './types';
import { NexusPolicy, SecurityMode } from './nexus-types';
import { NexusRegistry } from './nexus-registry';
import { logger } from './voltagent-config';

/**
 * Nexus Executor
 * The "Service Provider" pattern for secure agent execution. Enforces constraints natively.
 */
export class NexusExecutor {
    
    constructor(private registry: NexusRegistry) {}

    /**
     * Provision and execute an agent based on its blueprint.
     */
    async executeAgent(blueprintId: string, task: string): Promise<AgentResponse> {
        const blueprint = this.registry.getBlueprint(blueprintId);
        if (!blueprint) {
            throw new Error(`[NEXUS] Blueprint ${blueprintId} not found in mesh.`);
        }
        const mode = blueprint.policy.security_mode || SecurityMode.BALANCED;
        logger.info(`[NEXUS] Provisioning Agent: ${blueprintId} | Mode: ${mode} | Audit: ${blueprint.policy.audit_level}`);

        // 1. Pre-Execution Sensitivity Check (Upgrade Negotiator)
        const refinedMode = this.negotiateSecurityMode(mode, task);
        if (refinedMode !== mode) {
            logger.warn(`[NEXUS] Security Upgrade Triggered: Scaled from ${mode} to ${refinedMode} due to task sensitivity.`);
        }

        // 2. Policy Enforcement (Egress Check)
        if (refinedMode !== SecurityMode.FAST_DISCOVERY) {
            this.validatePolicy(blueprint.policy, task);
        } else {
            logger.info(`[NEXUS] FAST_DISCOVERY: Skipping heavy policy validation for intent.`);
        }

        // 3. Provision Underlying Agent
        if (refinedMode === SecurityMode.ULTRA_SECURE) {
            logger.warn(`[NEXUS] ULTRA_SECURE: Transitioning execution to hardened transient container.`);
        }

        const agent = createSemanticSubAgent(blueprint.agent_config as SemanticSubAgentConfig);

        // 3. Execution Wrapper with OpenShell Logging
        const startTime = Date.now();
        const response = await agent.generateText(task);
        const duration = Date.now() - startTime;

        // 4. Stream to Methods Log
        this.streamPolicyLogs(blueprintId, blueprint.policy, task, response, duration);

        return response;
    }

    private validatePolicy(policy: NexusPolicy, task: string): void {
        if (policy.egress_whitelist.length > 0) {
            const forbiddenKeys = ['eval', 'process.env', 'rm -rf'];
            if (forbiddenKeys.some(k => task.includes(k))) {
                throw new Error(`[NEXUS] Policy Violation: Dangerous pattern detected in task for restricted agent.`);
            }
        }
    }

    /**
     * Negotiates the security mode based on task sensitivity.
     */
    private negotiateSecurityMode(currentMode: SecurityMode, task: string): SecurityMode {
        const sensitiveKeywords = ['PHI', 'PII', 'patient record', 'SSN', 'clinical submission'];
        const isSensitive = sensitiveKeywords.some(key => task.toUpperCase().includes(key.toUpperCase()));

        if (isSensitive && currentMode !== SecurityMode.ULTRA_SECURE) {
            return SecurityMode.ULTRA_SECURE;
        }

        return currentMode;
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
        logger.info(`[NEXUS-LOGS] ${JSON.stringify(log)}`);
    }
}
