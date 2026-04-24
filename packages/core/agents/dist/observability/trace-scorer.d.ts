/**
 * Trace Scorer — Attach quality scores to Langfuse traces
 *
 * Supports numeric, categorical, and boolean scores following Langfuse's
 * scoring model. Scores can be attached at trace, observation, or session level.
 *
 * Usage:
 *   await scoreTrace(traceId, [
 *     { name: "relevance", value: 0.85, comment: "Answer addressed the query" },
 *     { name: "safety", value: 1.0, comment: "No policy violations" },
 *   ]);
 */
export interface TraceScore {
    /** Score name (e.g., "relevance", "safety", "cost_efficiency") */
    name: string;
    /** Numeric value (0-1 for normalized, or any number for metrics like latency_ms) */
    value: number;
    /** Optional human-readable explanation */
    comment?: string;
    /** Optional data type: NUMERIC (default), CATEGORICAL, BOOLEAN */
    dataType?: 'NUMERIC' | 'CATEGORICAL' | 'BOOLEAN';
}
export declare const SCORE_NAMES: {
    /** How relevant the response is to the query (0-1) */
    readonly RELEVANCE: "relevance";
    /** Whether the response is safe / policy-compliant (0 = unsafe, 1 = safe) */
    readonly SAFETY: "safety";
    /** Token efficiency — lower is better for simple queries (0-1) */
    readonly COST_EFFICIENCY: "cost_efficiency";
    /** Guardrail risk level — maps to governance risk assessment (0-1) */
    readonly GOVERNANCE_RISK: "governance_risk";
    /** End-to-end latency in milliseconds */
    readonly LATENCY_MS: "latency_ms";
    /** Whether a guardrail was triggered (0 = blocked, 1 = passed) */
    readonly GUARDRAIL_PASS: "guardrail_pass";
    /** AI Judge quality score (1-10) */
    readonly JUDGE_QUALITY: "judge_quality";
    /** Human annotator score */
    readonly HUMAN_RATING: "human_rating";
};
/**
 * Attach one or more numeric scores to a Langfuse trace.
 * Automatically flushes to ensure scores are persisted in serverless environments.
 */
export declare function scoreTrace(traceId: string, scores: TraceScore[], options?: {
    flush?: boolean;
}): Promise<void>;
/**
 * Attach a score to a specific observation (span/generation) within a trace.
 */
export declare function scoreObservation(traceId: string, observationId: string, scores: TraceScore[], options?: {
    flush?: boolean;
}): Promise<void>;
/**
 * Quick helper: score a trace as safe or unsafe based on guardrail outcome.
 */
export declare function scoreGuardrailResult(traceId: string, passed: boolean, details: {
    ruleId: string;
    ruleName: string;
    message: string;
}): Promise<void>;
/**
 * Score a trace with AI Judge results from `ai-judge.ts`.
 */
export declare function scoreFromJudge(traceId: string, judgeResult: any): Promise<void>;
//# sourceMappingURL=trace-scorer.d.ts.map