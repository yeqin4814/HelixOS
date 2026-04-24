/**
 * Evidence Platform Orchestrator — Unified Graph Orchestration (Finding F3)
 *
 * Implements the AbstractOrchestrator pattern to ensure consistent telemetry,
 * middleware execution, and context-awareness during study design.
 * Pending migration from Mastra to LangGraph.
 */
import { z } from 'zod';
import { AbstractOrchestrator } from './core/abstract-orchestrator';
import { type AgentRunContext } from './agent-middleware';
export declare const EvidencePlatformStateSchema: z.ZodObject<{
    requestId: z.ZodString;
    request: z.ZodString;
    intent: z.ZodEnum<{
        unknown: "unknown";
        design: "design";
        analytics: "analytics";
        reporting: "reporting";
        scoring: "scoring";
    }>;
    results: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
    finalResponse: z.ZodOptional<z.ZodString>;
    telemetry: z.ZodObject<{
        startTime: z.ZodNumber;
        endTime: z.ZodOptional<z.ZodNumber>;
        tokenUsage: z.ZodDefault<z.ZodNumber>;
    }, z.core.$strip>;
}, z.core.$strip>;
export type EvidencePlatformState = z.infer<typeof EvidencePlatformStateSchema>;
export declare class EvidenceOrchestrator extends AbstractOrchestrator<any> {
    protected readonly agentId = "evidence-agent";
    readonly agentName = "Evidence Agent";
    getSubAgents(): {
        name: string;
        purpose: string;
    }[];
    protected performWork(ctx: AgentRunContext, threadId: string): Promise<any>;
    protected handleError(error: any, ctx: AgentRunContext): any;
}
/**
 * Procedural bridge for Evidence Platform integration
 */
export declare const evidencePlatformOrchestrator: {
    name: string;
    purpose: string;
    version: string;
    getSubAgents: () => {
        name: string;
        purpose: string;
    }[];
    generateText: (message: string, options?: {
        threadId?: string;
    }) => Promise<any>;
};
//# sourceMappingURL=evidence-orchestrator.d.ts.map