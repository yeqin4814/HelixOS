import { llmJudge, LlmJudgeInput, JudgeVerdict } from './llm-judge';

/**
 * Run N independent judges in parallel and aggregate.
 *
 * Verdict aggregation: majority vote; ties break toward the more cautious
 * verdict (fail > flag > pass).
 * Score aggregation: median.
 * criteriaScores: per-criterion median.
 * reasons: union, deduplicated.
 * failedCriteria: union.
 */
export interface PanelInput<T> extends LlmJudgeInput<T> {
    /** Number of judges to run in parallel. Defaults to 3. */
    panelSize?: number;
}

export interface PanelVerdict extends JudgeVerdict {
    /** Individual judge verdicts, preserved for audit. */
    panel: JudgeVerdict[];
}

const VERDICT_CAUTION_RANK: Record<JudgeVerdict['verdict'], number> = {
    fail: 2,
    flag: 1,
    pass: 0,
};

function median(nums: number[]): number {
    if (nums.length === 0) return 0;
    const sorted = [...nums].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0
        ? (sorted[mid - 1] + sorted[mid]) / 2
        : sorted[mid];
}

function majorityVerdict(verdicts: JudgeVerdict['verdict'][]): JudgeVerdict['verdict'] {
    const counts: Record<string, number> = {};
    for (const v of verdicts) counts[v] = (counts[v] ?? 0) + 1;
    const max = Math.max(...Object.values(counts));
    const tied = (Object.entries(counts) as [JudgeVerdict['verdict'], number][])
        .filter(([, c]) => c === max)
        .map(([v]) => v);
    // Break ties toward more cautious verdict
    return tied.sort((a, b) => VERDICT_CAUTION_RANK[b] - VERDICT_CAUTION_RANK[a])[0];
}

export async function llmJudgePanel<T>(input: PanelInput<T>): Promise<PanelVerdict> {
    const size = input.panelSize ?? 3;
    const panel = await Promise.all(
        Array.from({ length: size }, () => llmJudge(input)),
    );

    const verdict = majorityVerdict(panel.map(p => p.verdict));
    const score = median(panel.map(p => p.score));

    const criteriaScores: Record<string, number> = {};
    for (const c of input.rubric.criteria) {
        criteriaScores[c.id] = median(panel.map(p => p.criteriaScores[c.id] ?? 0));
    }

    const reasons = Array.from(new Set(panel.flatMap(p => p.reasons)));
    const failedCriteria = Array.from(new Set(panel.flatMap(p => p.failedCriteria)));
    const degraded = panel.every(p => p.degraded);

    return {
        verdict,
        score,
        criteriaScores,
        reasons,
        failedCriteria,
        degraded,
        panel,
    };
}
