import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the voltagent-config model factory so no live LLM is ever called.
const mockInvoke = vi.fn();
const mockWithStructuredOutput = vi.fn(() => ({ invoke: mockInvoke }));

vi.mock('@/packages/core/agents/src/voltagent-config', () => ({
    getLangChainModel: vi.fn(() => ({
        withStructuredOutput: mockWithStructuredOutput,
    })),
    logger: {
        info: () => {},
        warn: () => {},
        error: () => {},
        debug: () => {},
    },
}));

import {
    llmJudge,
    buildJudgePrompt,
    type JudgeRubric,
} from '@/packages/core/agents/src/judge/llm-judge';
import { llmJudgePanel } from '@/packages/core/agents/src/judge/panel';
import { getLangChainModel } from '@/packages/core/agents/src/voltagent-config';

const rubric: JudgeRubric = {
    name: 'test-rubric',
    target: 'a test artifact',
    criteria: [
        { id: 'accuracy', description: 'Is the answer factually correct?' },
        { id: 'clarity', description: 'Is the answer easy to follow?' },
    ],
};

describe('llmJudge', () => {
    beforeEach(() => {
        mockInvoke.mockReset();
        mockWithStructuredOutput.mockClear();
        (getLangChainModel as any).mockReturnValue({
            withStructuredOutput: mockWithStructuredOutput,
        });
    });

    it('returns pass verdict when all criteria score above threshold', async () => {
        mockInvoke.mockResolvedValueOnce({
            criteriaScores: { accuracy: 0.95, clarity: 0.9 },
            reasons: ['solid work'],
        });

        const verdict = await llmJudge({ candidate: 'hello', rubric });

        expect(verdict.verdict).toBe('pass');
        expect(verdict.score).toBeCloseTo(0.925, 3);
        expect(verdict.failedCriteria).toEqual([]);
        expect(verdict.degraded).toBe(false);
    });

    it('returns flag verdict when score is between fail and pass thresholds', async () => {
        mockInvoke.mockResolvedValueOnce({
            criteriaScores: { accuracy: 0.7, clarity: 0.7 },
            reasons: ['could be tighter'],
        });

        const verdict = await llmJudge({ candidate: 'meh', rubric });

        expect(verdict.verdict).toBe('flag');
        expect(verdict.score).toBeCloseTo(0.7, 3);
    });

    it('returns fail verdict when score is below the fail threshold', async () => {
        mockInvoke.mockResolvedValueOnce({
            criteriaScores: { accuracy: 0.2, clarity: 0.3 },
            reasons: ['inaccurate', 'unclear'],
        });

        const verdict = await llmJudge({ candidate: 'bad', rubric });

        expect(verdict.verdict).toBe('fail');
        expect(verdict.score).toBeCloseTo(0.25, 3);
        expect(verdict.failedCriteria).toEqual(['accuracy', 'clarity']);
    });

    it('flags criteria below per-criterion threshold even when aggregate passes', async () => {
        const weighted: JudgeRubric = {
            ...rubric,
            criteria: [
                { id: 'accuracy', description: 'Correct?', weight: 4 },
                { id: 'clarity', description: 'Clear?', weight: 1 },
            ],
        };
        mockInvoke.mockResolvedValueOnce({
            criteriaScores: { accuracy: 1.0, clarity: 0.3 },
            reasons: ['unclear phrasing'],
        });

        const verdict = await llmJudge({ candidate: 'x', rubric: weighted });

        expect(verdict.verdict).toBe('pass');
        expect(verdict.failedCriteria).toContain('clarity');
    });

    it('returns a degraded flag verdict when the model is unavailable', async () => {
        (getLangChainModel as any).mockReturnValueOnce(null);

        const verdict = await llmJudge({ candidate: 'x', rubric });

        expect(verdict.verdict).toBe('flag');
        expect(verdict.degraded).toBe(true);
        expect(verdict.score).toBe(0.5);
        expect(verdict.reasons[0]).toMatch(/unavailable/);
    });

    it('returns a degraded flag verdict when model lacks withStructuredOutput', async () => {
        (getLangChainModel as any).mockReturnValueOnce({ invoke: vi.fn() });

        const verdict = await llmJudge({ candidate: 'x', rubric });

        expect(verdict.verdict).toBe('flag');
        expect(verdict.degraded).toBe(true);
    });

    it('returns a degraded flag verdict when invokeStructuredModel exhausts retries', async () => {
        mockInvoke.mockRejectedValue(new Error('upstream 500'));

        const verdict = await llmJudge({ candidate: 'x', rubric, timeoutMs: 100 });

        expect(verdict.verdict).toBe('flag');
        expect(verdict.degraded).toBe(true);
    });

    it('includes context in the prompt when provided', () => {
        const prompt = buildJudgePrompt({
            candidate: 'answer',
            rubric,
            context: 'source: page 42',
        });
        expect(prompt).toContain('Reference context');
        expect(prompt).toContain('source: page 42');
        expect(prompt).toContain('[accuracy]');
        expect(prompt).toContain('[clarity]');
    });
});

describe('llmJudgePanel', () => {
    beforeEach(() => {
        mockInvoke.mockReset();
        mockWithStructuredOutput.mockClear();
        (getLangChainModel as any).mockReturnValue({
            withStructuredOutput: mockWithStructuredOutput,
        });
    });

    it('aggregates a panel of judges via median and majority vote', async () => {
        mockInvoke
            .mockResolvedValueOnce({
                criteriaScores: { accuracy: 0.9, clarity: 0.9 },
                reasons: ['great'],
            })
            .mockResolvedValueOnce({
                criteriaScores: { accuracy: 0.85, clarity: 0.85 },
                reasons: ['good'],
            })
            .mockResolvedValueOnce({
                criteriaScores: { accuracy: 0.4, clarity: 0.4 },
                reasons: ['bad outlier'],
            });

        const verdict = await llmJudgePanel({
            candidate: 'x',
            rubric,
            panelSize: 3,
        });

        expect(verdict.verdict).toBe('pass'); // 2 pass, 1 fail → majority pass
        expect(verdict.score).toBeCloseTo(0.85, 3); // median of 0.9, 0.85, 0.4
        expect(verdict.criteriaScores.accuracy).toBeCloseTo(0.85, 3);
        expect(verdict.reasons).toEqual(expect.arrayContaining(['great', 'good', 'bad outlier']));
        expect(verdict.panel).toHaveLength(3);
    });

    it('breaks verdict ties toward the more cautious verdict', async () => {
        mockInvoke
            .mockResolvedValueOnce({
                criteriaScores: { accuracy: 0.95, clarity: 0.95 },
                reasons: [],
            })
            .mockResolvedValueOnce({
                criteriaScores: { accuracy: 0.7, clarity: 0.7 },
                reasons: [],
            });

        const verdict = await llmJudgePanel({
            candidate: 'x',
            rubric,
            panelSize: 2,
        });

        // 1 pass + 1 flag tie → cautious wins → flag
        expect(verdict.verdict).toBe('flag');
    });

    it('marks panel as degraded only when every judge degraded', async () => {
        (getLangChainModel as any).mockReturnValue(null);

        const verdict = await llmJudgePanel({
            candidate: 'x',
            rubric,
            panelSize: 2,
        });

        expect(verdict.degraded).toBe(true);
        expect(verdict.verdict).toBe('flag');
    });
});
