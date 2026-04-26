/**
 * Policy Agent — Sub-Agents (Orchestrators)
 *
 * Specialized sub-agents refactored to the Microsoft Agent Framework (RC).
 */
import { z } from 'zod';
export declare const SentinelStateSchema: z.ZodObject<{
    assetId: z.ZodString;
    checks: z.ZodDefault<z.ZodArray<z.ZodObject<{
        policyId: z.ZodString;
        status: z.ZodEnum<{
            COMPLIANT: "COMPLIANT";
            NON_COMPLIANT: "NON_COMPLIANT";
            UNKNOWN: "UNKNOWN";
        }>;
        details: z.ZodString;
    }, z.core.$strip>>>;
    summary: z.ZodOptional<z.ZodString>;
    isActive: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
export type SentinelState = z.infer<typeof SentinelStateSchema>;
export declare const sentinelAgent: {
    name: string;
    purpose: string;
    generateText: (message: string) => Promise<{
        text: string | undefined;
        state: {
            assetId: string;
            checks: {
                policyId: string;
                status: "COMPLIANT" | "NON_COMPLIANT" | "UNKNOWN";
                details: string;
            }[];
            isActive: boolean;
            summary?: string | undefined;
        };
    }>;
};
export declare const EnforcerStateSchema: z.ZodObject<{
    policyId: z.ZodString;
    action: z.ZodString;
    targets: z.ZodArray<z.ZodString>;
    status: z.ZodEnum<{
        PENDING: "PENDING";
        EXECUTED: "EXECUTED";
        FAILED: "FAILED";
    }>;
    result: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type EnforcerState = z.infer<typeof EnforcerStateSchema>;
export declare const enforcerAgent: {
    name: string;
    purpose: string;
    generateText: (message: string) => Promise<{
        text: string | undefined;
        state: {
            policyId: string;
            action: string;
            targets: string[];
            status: "PENDING" | "EXECUTED" | "FAILED";
            result?: string | undefined;
        };
    }>;
};
export declare const codifierAgent: import("..").SemanticSubAgent;
//# sourceMappingURL=sub-agents.d.ts.map