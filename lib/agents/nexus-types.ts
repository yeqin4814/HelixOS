import { z } from 'zod';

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
