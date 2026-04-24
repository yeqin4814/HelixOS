/**
 * Investigator Orchestrator — Microsoft Agent Framework Refactor
 */
import { z } from 'zod';
export declare const InvestigatorStateSchema: z.ZodObject<{
    subject: z.ZodString;
    findings: z.ZodDefault<z.ZodArray<z.ZodString>>;
    confidence: z.ZodDefault<z.ZodNumber>;
    recommendation: z.ZodOptional<z.ZodString>;
    summary: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type InvestigatorState = z.infer<typeof InvestigatorStateSchema>;
export declare const investigatorOrchestrator: {
    name: string;
    purpose: string;
    generateText: (message: string) => Promise<{
        text: string | undefined;
        state: {
            subject: string;
            findings: string[];
            confidence: number;
            recommendation?: string | undefined;
            summary?: string | undefined;
        };
    }>;
};
//# sourceMappingURL=investigator-orchestrator.d.ts.map