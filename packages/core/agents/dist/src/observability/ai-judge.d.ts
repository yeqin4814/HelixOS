/**
 * AI-as-a-Judge Evaluation Engine
 *
 * Uses specialized prompts to grade agent interactions on quality,
 * truthfulness, and safety.
 */
export interface JudgeResult {
    scores: {
        relevance: number;
        accuracy: number;
        professionalism: number;
    };
    analysis: string;
}
export declare const GRADING_CRITERIA: {
    RELEVANCE: {
        name: string;
        description: string;
        rubric: string;
    };
    ACCURACY: {
        name: string;
        description: string;
        rubric: string;
    };
    PROFESSIONALISM: {
        name: string;
        description: string;
        rubric: string;
    };
};
/**
 * AI-as-a-Judge: Evaluates a model's response against a set of quality pillars.
 */
export declare function evaluateResponse(prompt: string, response: string): Promise<JudgeResult | null>;
/**
 * Batch evaluate a set of traces.
 */
export declare function evaluateBatch(pairs: {
    prompt: string;
    response: string;
}[]): Promise<(JudgeResult | null)[]>;
//# sourceMappingURL=ai-judge.d.ts.map