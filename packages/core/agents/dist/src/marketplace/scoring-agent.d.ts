import { Agent } from '@voltagent/core';
import { z } from 'zod';
export declare const scoreDataSourceTool: import("@voltagent/core").Tool<z.ZodObject<{
    sourceTitle: z.ZodString;
    vendor: z.ZodString;
    useCase: z.ZodString;
    metadata: z.ZodRecord<z.ZodString, z.ZodAny>;
}, z.core.$strip>, undefined>;
export declare const governanceScoringAgent: Agent;
//# sourceMappingURL=scoring-agent.d.ts.map