import { z } from 'zod';

/**
 * Blackwell-specific System Error Schema
 * Handles timeouts and malformed inference responses gracefully.
 */
export const SystemErrorSchema = z.object({
    code: z.string().default('BLACKWELL_INFERENCE_TIMEOUT'),
    message: z.string(),
    component: z.string().describe('Which agent or graph failed'),
    severity: z.enum(['FATAL', 'WARNING', 'RETRYABLE']).default('RETRYABLE'),
    retryCount: z.number().default(0),
    timestamp: z.string().default(() => new Date().toISOString()),
});

export type SystemError = z.infer<typeof SystemErrorSchema>;
