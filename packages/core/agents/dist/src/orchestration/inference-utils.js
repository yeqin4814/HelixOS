import { SystemMessage, HumanMessage } from '@langchain/core/messages';
import { SystemErrorSchema } from './error-schemas';
import { logger } from '../voltagent-config';
import { withTimeout } from './timeout-utils';
/**
 * Secure inference wrapper with retry logic and standardized error reporting.
 * Follows SOLID (SRP/OCP) by separating retry orchestration from domain logic.
 */
export async function invokeStructuredModel(model, messages, schema, options) {
    var _a, _b;
    const maxRetries = (_a = options.maxRetries) !== null && _a !== void 0 ? _a : 2;
    const timeoutMs = (_b = options.timeoutMs) !== null && _b !== void 0 ? _b : 60000;
    let attempts = 0;
    const finalErrors = [];
    let result = options.fallbackValue;
    const structuredModel = model.withStructuredOutput(schema);
    while (attempts <= maxRetries) {
        try {
            // Standardize messages
            const formattedMessages = messages.map(m => {
                if (Array.isArray(m)) {
                    if (m[0] === 'system')
                        return new SystemMessage(m[1]);
                    return new HumanMessage(m[1]);
                }
                return m;
            });
            // Inject "raw JSON only" instruction if not present
            if (options.systemMessage) {
                formattedMessages.unshift(new SystemMessage(`${options.systemMessage} Respond in raw JSON ONLY.`));
            }
            result = await withTimeout(structuredModel.invoke(formattedMessages), timeoutMs, options.component);
            break; // Success
        }
        catch (error) {
            attempts++;
            const errorMessage = error instanceof Error ? error.message : String(error);
            const isTimeout = (error === null || error === void 0 ? void 0 : error.code) === 'BLACKWELL_INFERENCE_TIMEOUT' || errorMessage.toLowerCase().includes('timeout');
            logger.warn(`[INFERENCE-RETRY] ${options.component} - Attempt ${attempts} failed: ${errorMessage}`);
            const sysError = SystemErrorSchema.parse({
                message: errorMessage,
                component: options.component,
                retryCount: attempts,
                code: isTimeout ? 'BLACKWELL_INFERENCE_TIMEOUT' : 'LLM_STRUCTURED_ERROR'
            });
            finalErrors.push(sysError);
            if (attempts > maxRetries) {
                logger.error(`[INFERENCE-FAILURE] ${options.component} - Exhausted all ${maxRetries} retries.`);
                result = options.fallbackValue;
            }
        }
    }
    return { result, errors: finalErrors };
}
//# sourceMappingURL=inference-utils.js.map