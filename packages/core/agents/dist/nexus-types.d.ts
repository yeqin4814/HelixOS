import { z } from 'zod';
/**
 * Security Mode for Nexus Policy
 * Defines the trade-off between latency and clinical integrity.
 */
export declare enum SecurityMode {
    FAST_DISCOVERY = "FAST_DISCOVERY",
    BALANCED = "BALANCED",
    ULTRA_SECURE = "ULTRA_SECURE"
}
/**
 * Nexus Policy Schema (Landlock inspired)
 * Defines what an agent is ALLOWED to do in an enterprise sandbox.
 */
export declare const NexusPolicySchema: z.ZodObject<{
    egress_whitelist: z.ZodArray<z.ZodString>;
    max_tokens: z.ZodDefault<z.ZodNumber>;
    allow_file_system: z.ZodDefault<z.ZodBoolean>;
    audit_level: z.ZodDefault<z.ZodEnum<{
        NONE: "NONE";
        METADATA: "METADATA";
        FULL: "FULL";
    }>>;
    themis_compliance: z.ZodDefault<z.ZodBoolean>;
    security_mode: z.ZodDefault<z.ZodEnum<typeof SecurityMode>>;
}, z.core.$strip>;
/**
 * Nexus Blueprint Schema
 * Declarative definition of an agent as a service.
 */
export declare const AgentBlueprintSchema: z.ZodObject<{
    blueprint_id: z.ZodString;
    version: z.ZodString;
    agent_config: z.ZodAny;
    policy: z.ZodObject<{
        egress_whitelist: z.ZodArray<z.ZodString>;
        max_tokens: z.ZodDefault<z.ZodNumber>;
        allow_file_system: z.ZodDefault<z.ZodBoolean>;
        audit_level: z.ZodDefault<z.ZodEnum<{
            NONE: "NONE";
            METADATA: "METADATA";
            FULL: "FULL";
        }>>;
        themis_compliance: z.ZodDefault<z.ZodBoolean>;
        security_mode: z.ZodDefault<z.ZodEnum<typeof SecurityMode>>;
    }, z.core.$strip>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, z.core.$strip>;
export type AgentBlueprint = z.infer<typeof AgentBlueprintSchema>;
export type NexusPolicy = z.infer<typeof NexusPolicySchema>;
//# sourceMappingURL=nexus-types.d.ts.map