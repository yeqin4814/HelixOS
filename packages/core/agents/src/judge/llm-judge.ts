import { z } from 'zod';
import { HumanMessage } from '@langchain/core/messages';
import { getLangChainModel, logger } from '../voltagent-config';
import { invokeStructuredModel } from '../orchestration/inference-utils';

/**
 * LLM Judge — maker/checker boundary primitive.
 *
 * The judge is a standalone function. It runs in a fresh model invocation,
 * never as a later prompt in the same conversation as the maker. Callers
 * must explicitly invoke `llmJudge` after their maker has produced a
 * candidate. This is the architectural enforcement of the maker/checker
 * split described in docs/loop-engineering.md.
 *
 * Used by:
 * - Command Center governance turn checker (Loop 3)
 * - Command Center suggestion curator (Loop 4)
 * - Future: any quality gate that grades LLM output
 */

export interface JudgeCriterion {
    /** Stable identifier for this criterion (used as key in criteriaScores). */
    id: string;
    /** Human-readable description shown to the judge. */
    description: string;
    /** Optional weight in [0, 1]. Defaults to equal weighting. */
    weight?: number;
}

export interface JudgeRubric {
    /** Stable name for telemetry / logging. */
    name: string;
    /** What the judge is grading (e.g. "a governance turn response"). */
    target: string;
    /** Criteria each scored 0-1. */
    criteria: JudgeCriterion[];
    /** Aggregate score at or above which the verdict is `pass`. Default 0.8. */
    passThreshold?: number;
    /** Aggregate score below which the verdict is `fail`. Default 0.5. */
    failThreshold?: number;
}

export interface JudgeVerdict {
    verdict: 'pass' | 'flag' | 'fail';
    /** Weighted aggregate score in [0, 1]. */
    score: number;
    /** Per-criterion scores in [0, 1]. */
    criteriaScores: Record<string, number>;
    /** Free-form reasons supplied by the judge. */
    reasons: string[];
    /** Criterion ids that scored below their per-criterion pass threshold. */
    failedCriteria: string[];
    /** True if the judge model was unavailable and we returned a safe fallback. */
    degraded: boolean;
}

export interface LlmJudgeInput<T> {
    /** The artifact being graded. Stringified into the judge prompt. */
    candidate: T;
    rubric: JudgeRubric;
    /** Optional reference material (source docs, prior turns, etc). */
    context?: string;
    /** Model tier. Defaults to 'reasoning' — judging is not a fast-tier job. */
    tier?: 'fast' | 'reasoning';
    /** Timeout in ms. Defaults to 30s. */
    timeoutMs?: number;
}

const DEFAULT_PASS_THRESHOLD = 0.8;
const DEFAULT_FAIL_THRESHOLD = 0.5;
const PER_CRITERION_PASS_THRESHOLD = 0.6;

function buildSchema(rubric: JudgeRubric) {
    const scoreShape: Record<string, z.ZodNumber> = {};
    for (const c of rubric.criteria) {
        scoreShape[c.id] = z.number().min(0).max(1);
    }
    return z.object({
        criteriaScores: z.object(scoreShape),
        reasons: z.array(z.string()).max(10),
    });
}

function aggregate(
    rubric: JudgeRubric,
    criteriaScores: Record<string, number>,
): { score: number; failedCriteria: string[] } {
    const totalWeight = rubric.criteria.reduce((sum, c) => sum + (c.weight ?? 1), 0);
    let weightedSum = 0;
    const failedCriteria: string[] = [];
    for (const c of rubric.criteria) {
        const s = criteriaScores[c.id] ?? 0;
        weightedSum += s * (c.weight ?? 1);
        if (s < PER_CRITERION_PASS_THRESHOLD) failedCriteria.push(c.id);
    }
    return {
        score: totalWeight > 0 ? weightedSum / totalWeight : 0,
        failedCriteria,
    };
}

function verdictFromScore(
    score: number,
    rubric: JudgeRubric,
): 'pass' | 'flag' | 'fail' {
    const pass = rubric.passThreshold ?? DEFAULT_PASS_THRESHOLD;
    const fail = rubric.failThreshold ?? DEFAULT_FAIL_THRESHOLD;
    if (score >= pass) return 'pass';
    if (score < fail) return 'fail';
    return 'flag';
}

export function buildJudgePrompt<T>(input: LlmJudgeInput<T>): string {
    const criteriaList = input.rubric.criteria
        .map((c, i) => `${i + 1}. [${c.id}] ${c.description}`)
        .join('\n');
    const candidateStr = typeof input.candidate === 'string'
        ? input.candidate
        : JSON.stringify(input.candidate, null, 2);
    const contextBlock = input.context ? `\n\nReference context:\n${input.context}\n` : '';
    return `You are grading ${input.rubric.target}.

Criteria (score each 0.0–1.0):
${criteriaList}
${contextBlock}
Candidate to grade:
${candidateStr}

Return a strict JSON object with:
- criteriaScores: an object mapping each criterion id to its 0.0–1.0 score
- reasons: up to 10 short strings explaining the lowest scores

Do not be sycophantic. A score of 1.0 means the criterion is fully satisfied;
0.0 means it is not satisfied at all. Be willing to give low scores.`;
}

export async function llmJudge<T>(input: LlmJudgeInput<T>): Promise<JudgeVerdict> {
    const tier = input.tier ?? 'reasoning';
    const timeoutMs = input.timeoutMs ?? 30_000;
    const model = getLangChainModel(tier);

    if (!model) {
        logger.warn(`[LLM-JUDGE:${input.rubric.name}] No model available — returning degraded flag verdict.`);
        return degradedVerdict(input.rubric);
    }

    if (typeof (model as any).withStructuredOutput !== 'function') {
        logger.warn(`[LLM-JUDGE:${input.rubric.name}] Model lacks withStructuredOutput — returning degraded flag verdict.`);
        return degradedVerdict(input.rubric);
    }

    const schema = buildSchema(input.rubric);
    const prompt = buildJudgePrompt(input);

    const { result, errors } = await invokeStructuredModel(
        model,
        [new HumanMessage(prompt)],
        schema,
        {
            component: `LLMJudge:${input.rubric.name}`,
            systemMessage: 'You are an impartial grader. Score each criterion strictly.',
            fallbackValue: null,
            timeoutMs,
        },
    );

    if (!result || errors.length > 0 && result === null) {
        return degradedVerdict(input.rubric);
    }

    const { score, failedCriteria } = aggregate(input.rubric, result.criteriaScores);
    return {
        verdict: verdictFromScore(score, input.rubric),
        score,
        criteriaScores: result.criteriaScores,
        reasons: result.reasons,
        failedCriteria,
        degraded: false,
    };
}

function degradedVerdict(rubric: JudgeRubric): JudgeVerdict {
    const criteriaScores: Record<string, number> = {};
    for (const c of rubric.criteria) criteriaScores[c.id] = 0.5;
    return {
        verdict: 'flag',
        score: 0.5,
        criteriaScores,
        reasons: ['judge unavailable; returning degraded flag verdict'],
        failedCriteria: [],
        degraded: true,
    };
}
