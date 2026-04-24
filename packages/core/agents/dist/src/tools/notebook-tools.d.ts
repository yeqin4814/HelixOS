import { z } from 'zod';
export declare const createNotebook: import("@voltagent/core").Tool<z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, undefined>;
export declare const addResearchNote: import("@voltagent/core").Tool<z.ZodObject<{
    notebookId: z.ZodString;
    title: z.ZodString;
    content: z.ZodString;
}, z.core.$strip>, undefined>;
export declare const listResearchNotebooks: import("@voltagent/core").Tool<z.ZodObject<{}, z.core.$strip>, undefined>;
export declare const listResearchNotes: import("@voltagent/core").Tool<z.ZodObject<{
    notebookId: z.ZodString;
}, z.core.$strip>, undefined>;
export declare const getResearchNotebook: import("@voltagent/core").Tool<z.ZodObject<{
    notebookId: z.ZodString;
}, z.core.$strip>, undefined>;
export declare const searchResearchNotes: import("@voltagent/core").Tool<z.ZodObject<{
    notebookId: z.ZodString;
    query: z.ZodString;
}, z.core.$strip>, undefined>;
//# sourceMappingURL=notebook-tools.d.ts.map