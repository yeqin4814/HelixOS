/**
 * JARVIS Intent Detection
 *
 * Separates the logic of "understanding what the user wants" from the UI context.
 * This allows for more complex intent matching (regex, fuzzy, or lightweight NLP)
 * and makes the system multi-lingual/multi-persona ready.
 */
export type JarvisIntent = "GREETING" | "DISMISSAL" | "COMMAND" | "STATUS_CHECK" | "UNKNOWN";
interface IntentResult {
    intent: JarvisIntent;
    confidence: number;
    payload?: any;
}
/**
 * Basic intent detection using pattern matching.
 * In a full production system, this could be a call to a small local model
 * or a more complex heuristics engine.
 */
export declare function detectIntent(text: string): IntentResult;
/**
 * Get a contextual greeting response.
 */
export declare function getGreetingResponse(): string;
export {};
//# sourceMappingURL=jarvis-intents.d.ts.map