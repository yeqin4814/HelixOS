/**
 * Auditor Orchestrator — Microsoft Agent Framework Refactor
 */
import { z } from 'zod';
export declare const AuditorStateSchema: z.ZodObject<{
    context: z.ZodString;
    rulesProcessed: z.ZodDefault<z.ZodNumber>;
    violations: z.ZodDefault<z.ZodArray<z.ZodString>>;
    score: z.ZodDefault<z.ZodNumber>;
    summary: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type AuditorState = z.infer<typeof AuditorStateSchema>;
export declare const auditorOrchestrator: {
    name: string;
    purpose: string;
    generateText: (message: string, options?: {
        skipSummary?: boolean;
    }) => Promise<{
        text: string | undefined;
        state: {
            context: string;
            rulesProcessed: number;
            violations: string[];
            score: number;
            summary?: string | undefined;
        };
    }>;
};
//# sourceMappingURL=auditor-orchestrator.d.ts.map