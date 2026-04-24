import { z } from 'zod';
/**
 * Blackwell-specific System Error Schema
 * Handles timeouts and malformed inference responses gracefully.
 */
export declare const SystemErrorSchema: z.ZodObject<{
    code: z.ZodDefault<z.ZodString>;
    message: z.ZodString;
    component: z.ZodString;
    severity: z.ZodDefault<z.ZodEnum<{
        WARNING: "WARNING";
        FATAL: "FATAL";
        RETRYABLE: "RETRYABLE";
    }>>;
    retryCount: z.ZodDefault<z.ZodNumber>;
    timestamp: z.ZodDefault<z.ZodString>;
}, z.core.$strip>;
export type SystemError = z.infer<typeof SystemErrorSchema>;
//# sourceMappingURL=error-schemas.d.ts.map