import { z } from 'zod';
export declare const pubmedSearch: import("@voltagent/core").Tool<z.ZodObject<{
    query: z.ZodString;
    maxResults: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    api_key: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, undefined>;
export declare const fetchPubMedDetails: import("@voltagent/core").Tool<z.ZodObject<{
    pmids: z.ZodArray<z.ZodString>;
    api_key: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, undefined>;
//# sourceMappingURL=pubmed.d.ts.map