import { Agent } from '@voltagent/core';
import { z } from 'zod';
export declare const syntheticDataTool: import("@voltagent/core").Tool<z.ZodObject<{
    count: z.ZodDefault<z.ZodNumber>;
    schema: z.ZodString;
    constraints: z.ZodOptional<z.ZodArray<z.ZodString>>;
}, z.core.$strip>, undefined>;
export declare const digitalTwinTool: import("@voltagent/core").Tool<z.ZodObject<{
    therapeuticArea: z.ZodString;
    condition: z.ZodString;
}, z.core.$strip>, undefined>;
export declare const dataAnalyticsAgent: Agent;
//# sourceMappingURL=synthetic-engine.d.ts.map