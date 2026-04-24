import { z } from 'zod';
export declare const medicalSearch: import("@voltagent/core").Tool<z.ZodObject<{
    query: z.ZodString;
}, z.core.$strip>, undefined>;
export declare const getHealthStats: import("@voltagent/core").Tool<z.ZodObject<{
    indicator: z.ZodString;
    country: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, undefined>;
export declare const getDrugDetailsByLabel: import("@voltagent/core").Tool<z.ZodObject<{
    drugName: z.ZodString;
}, z.core.$strip>, undefined>;
export declare const searchClinicalTrials: import("@voltagent/core").Tool<z.ZodObject<{
    query: z.ZodString;
    limit: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
}, z.core.$strip>, undefined>;
export declare const getClinicalTrialDetails: import("@voltagent/core").Tool<z.ZodObject<{
    nctId: z.ZodString;
}, z.core.$strip>, undefined>;
//# sourceMappingURL=medical-mcp.d.ts.map