import { z } from 'zod';

/**
 * Security Mode for Nexus Policy
 * Defines the trade-off between latency and clinical integrity.
 */
export enum SecurityMode {
    FAST_DISCOVERY = 'FAST_DISCOVERY',
    BALANCED = 'BALANCED',
    ULTRA_SECURE = 'ULTRA_SECURE',
}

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
    security_mode: z.nativeEnum(SecurityMode).default(SecurityMode.BALANCED),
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
