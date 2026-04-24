import { z } from 'zod';
export declare const TTEFrameworkSchema: z.ZodObject<{
    studyName: z.ZodString;
    population: z.ZodString;
    intervention: z.ZodString;
    comparator: z.ZodString;
    outcome: z.ZodString;
    eligibilityCriteria: z.ZodArray<z.ZodString>;
    causalEstimand: z.ZodString;
}, z.core.$strip>;
export declare const tteFrameworkTool: {
    description: string;
    parameters: z.ZodObject<{
        concept: z.ZodString;
    }, z.core.$strip>;
    execute: (args: {
        concept: string;
    }) => Promise<any>;
};
export declare const gapAnalysisTool: import("@voltagent/core").Tool<z.ZodObject<{
    studyObjective: z.ZodString;
    targetPopulation: z.ZodString;
}, z.core.$strip>, undefined>;
export declare const scenarioTool: {
    description: string;
    parameters: z.ZodObject<{
        studyName: z.ZodString;
        population: z.ZodString;
        intervention: z.ZodString;
        comparator: z.ZodString;
        outcome: z.ZodString;
        eligibilityCriteria: z.ZodArray<z.ZodString>;
        causalEstimand: z.ZodString;
    }, z.core.$strip>;
    execute: (args: z.infer<typeof TTEFrameworkSchema>) => Promise<any>;
};
//# sourceMappingURL=study-design-tools.d.ts.map