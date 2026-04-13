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

import { getLangfuse, flushLangfuse } from "./langfuse-bridge";

// ─── Score Types ────────────────────────────────────────────────────────────────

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

// ─── Standard Score Definitions ──────────────────────────────────────────────────

export const SCORE_NAMES = {
    /** How relevant the response is to the query (0-1) */
    RELEVANCE: 'relevance',
    /** Whether the response is safe / policy-compliant (0 = unsafe, 1 = safe) */
    SAFETY: 'safety',
    /** Token efficiency — lower is better for simple queries (0-1) */
    COST_EFFICIENCY: 'cost_efficiency',
    /** Guardrail risk level — maps to governance risk assessment (0-1) */
    GOVERNANCE_RISK: 'governance_risk',
    /** End-to-end latency in milliseconds */
    LATENCY_MS: 'latency_ms',
    /** Whether a guardrail was triggered (0 = blocked, 1 = passed) */
    GUARDRAIL_PASS: 'guardrail_pass',
    /** AI Judge quality score (1-10) */
    JUDGE_QUALITY: 'judge_quality',
    /** Human annotator score */
    HUMAN_RATING: 'human_rating',
} as const;

// ─── Core Functions ──────────────────────────────────────────────────────────────

/**
 * Attach one or more numeric scores to a Langfuse trace.
 * Automatically flushes to ensure scores are persisted in serverless environments.
 */
export async function scoreTrace(
    traceId: string,
    scores: TraceScore[],
    options?: { flush?: boolean }
): Promise<void> {
    const lf = getLangfuse();
    for (const score of scores) {
        lf.score({
            traceId,
            name: score.name,
            value: score.value,
            comment: score.comment,
        });
    }
    if (options?.flush !== false) {
        await flushLangfuse();
    }
}

/**
 * Attach a score to a specific observation (span/generation) within a trace.
 */
export async function scoreObservation(
    traceId: string,
    observationId: string,
    scores: TraceScore[],
    options?: { flush?: boolean }
): Promise<void> {
    const lf = getLangfuse();
    for (const score of scores) {
        lf.score({
            traceId,
            observationId,
            name: score.name,
            value: score.value,
            comment: score.comment,
        });
    }
    if (options?.flush !== false) {
        await flushLangfuse();
    }
}

/**
 * Quick helper: score a trace as safe or unsafe based on guardrail outcome.
 */
export async function scoreGuardrailResult(
    traceId: string,
    passed: boolean,
    details: { ruleId: string; ruleName: string; message: string }
): Promise<void> {
    await scoreTrace(traceId, [
        {
            name: `${SCORE_NAMES.GUARDRAIL_PASS}:${details.ruleId}`,
            value: passed ? 1 : 0,
            comment: `${details.ruleName}: ${details.message}`,
        },
    ]);
}

/**
 * Score a trace with AI Judge results from `ai-judge.ts`.
 */
export async function scoreFromJudge(
    traceId: string,
    judgeResult: any // Use any or import JudgeResult to avoid circular deps if needed
): Promise<void> {
    const scores = judgeResult.scores;
    const analysis = judgeResult.analysis;

    await scoreTrace(traceId, [
        {
            name: "relevance",
            value: scores.relevance,
            comment: analysis,
        },
        {
            name: "accuracy",
            value: scores.accuracy,
            comment: analysis,
        },
        {
            name: "professionalism",
            value: scores.professionalism,
            comment: analysis,
        },
        // Also keep a legacy/aggregated judge_quality score (average)
        {
            name: SCORE_NAMES.JUDGE_QUALITY,
            value: (scores.relevance + scores.accuracy + scores.professionalism) / 3,
            comment: "Aggregated AI Judge Quality Score",
        }
    ]);
}
