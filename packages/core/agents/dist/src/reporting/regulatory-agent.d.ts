import { Agent } from '@voltagent/core';
import { z } from 'zod';
export declare const regulatoryDraftingTool: import("@voltagent/core").Tool<z.ZodObject<{
    sections: z.ZodArray<z.ZodString>;
    analysisSummary: z.ZodString;
    studyTitle: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, undefined>;
export declare const regulatoryReportingAgent: Agent;
//# sourceMappingURL=regulatory-agent.d.ts.map