import { z } from 'zod';
import { BaseMessage } from '@langchain/core/messages';
export interface InferenceOptions {
    component: string;
    maxRetries?: number;
    timeoutMs?: number;
    systemMessage?: string;
    fallbackValue: any;
}
/**
 * Secure inference wrapper with retry logic and standardized error reporting.
 * Follows SOLID (SRP/OCP) by separating retry orchestration from domain logic.
 */
export declare function invokeStructuredModel<T>(model: any, messages: (BaseMessage | [string, string])[], schema: z.ZodType<T>, options: InferenceOptions): Promise<{
    result: T;
    errors: any[];
}>;
//# sourceMappingURL=inference-utils.d.ts.map