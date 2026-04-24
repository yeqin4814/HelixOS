/**
 * Prompt injection sanitization utilities for the agent layer.
 *
 * This module provides detection and sanitization of prompt injection
 * attempts in user inputs before they reach LLM prompts.
 */
export interface PromptSanitizeOptions {
    maxLength?: number;
    stripMarkdown?: boolean;
    logDetections?: boolean;
}
/** Named injection patterns used for detection and sanitization. */
export declare const INJECTION_PATTERNS: readonly {
    name: string;
    pattern: RegExp;
}[];
/**
 * Detect whether input contains prompt injection patterns.
 * Returns which patterns matched (for logging). Does NOT block.
 */
export declare function detectInjection(input: string): {
    detected: boolean;
    patterns: string[];
};
/**
 * Sanitize user input to neutralize prompt injection attempts.
 * Returns a cleaned string safe for inclusion in LLM prompts.
 */
export declare function sanitizePromptInput(input: string, options?: PromptSanitizeOptions): string;
//# sourceMappingURL=prompt-sanitizer.d.ts.map