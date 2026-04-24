import { z } from 'zod';
export declare const PartnershipStateSchema: z.ZodObject<{
    reviewId: z.ZodString;
    vendorId: z.ZodString;
    intent: z.ZodEnum<{
        unknown: "unknown";
        score_capabilities: "score_capabilities";
        score_partnership: "score_partnership";
        remediate_relationship: "remediate_relationship";
        sentiment_scan: "sentiment_scan";
        outreach: "outreach";
    }>;
    request: z.ZodString;
    results: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
    finalResponse: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type PartnershipState = z.infer<typeof PartnershipStateSchema>;
export declare const vendorPartnershipOrchestrator: {
    name: string;
    purpose: string;
    generateText: (message: string, vendorId?: string, parsedIntent?: string) => Promise<{
        text: string | undefined;
        state: {
            reviewId: string;
            vendorId: string;
            intent: "unknown" | "score_capabilities" | "score_partnership" | "remediate_relationship" | "sentiment_scan" | "outreach";
            request: string;
            results: Record<string, any>;
            finalResponse?: string | undefined;
        };
    }>;
};
//# sourceMappingURL=partnership-orchestrator.d.ts.map