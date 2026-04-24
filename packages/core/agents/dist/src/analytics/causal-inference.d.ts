import { Agent } from '@voltagent/core';
import { z } from 'zod';
export declare const doubleProgrammingTool: import("@voltagent/core").Tool<z.ZodObject<{
    method: z.ZodEnum<{
        iptw: "iptw";
        msm: "msm";
        gformula: "gformula";
    }>;
    estimand: z.ZodString;
    covariates: z.ZodArray<z.ZodString>;
}, z.core.$strip>, undefined>;
export declare const causalInferenceAgent: Agent;
//# sourceMappingURL=causal-inference.d.ts.map