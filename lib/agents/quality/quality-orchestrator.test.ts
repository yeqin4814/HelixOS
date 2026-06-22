import { describe, it, expect } from 'vitest';
import {
    QualityOrchestrator,
    type QualityStreamEvent,
    type QualityGraphStreamer,
    type QualityProcessInput,
} from '@/lib/agents/quality/quality-orchestrator';
import type { QualityGraphUpdate } from '@/packages/core/agents/src/orchestration/quality-graph';

const INPUT: QualityProcessInput = {
    query: 'audit the claims dataset',
    threadId: 't-1',
    userId: 'u-1',
};

/** Builds a fake graph streamer that yields the three node updates in order. */
function fakeStreamer(opts: {
    score: number;
    /** A deliberately WRONG status the model might emit — must be ignored. */
    modelStatus?: string;
    findings?: string[];
    recommendation?: string;
}): QualityGraphStreamer {
    const updates: QualityGraphUpdate[] = [
        { classifyIntent: { intent: 'audit', auditTrail: ['routed: audit'] } },
        { gatherEvidence: { results: { audit: { score: opts.score } }, auditTrail: ['gathered'] } },
        {
            synthesis: {
                assessment: {
                    score: opts.score,
                    status: opts.modelStatus ?? 'pass',
                    findings: opts.findings ?? ['f1'],
                    recommendation: opts.recommendation ?? 'do x',
                },
            },
        },
    ];
    return async function* () {
        for (const u of updates) yield u;
    };
}

async function collect(streamer: QualityGraphStreamer): Promise<QualityStreamEvent[]> {
    const orchestrator = new QualityOrchestrator({ graphStreamer: streamer });
    const events: QualityStreamEvent[] = [];
    await orchestrator.processStream(INPUT, (e) => events.push(e));
    return events;
}

describe('QualityOrchestrator.processStream — Phase 1', () => {
    it('LOOP CONTRACT: terminates and emits phases in order ending with complete', async () => {
        const events = await collect(fakeStreamer({ score: 90 }));
        const phases = events.filter((e) => e.type === 'phase').map((e) => (e as { phase: string }).phase);
        expect(phases).toEqual(['intake', 'classifying', 'gathering', 'synthesizing', 'complete']);
        // Steps are monotonic.
        const steps = events.filter((e) => e.type === 'phase').map((e) => (e as { step: number }).step);
        expect(steps).toEqual([...steps].sort((a, b) => a - b));
    });

    it('LOOP CONTRACT: produces the structured complete shape', async () => {
        const events = await collect(fakeStreamer({ score: 90, findings: ['a', 'b'], recommendation: 'rec' }));
        const complete = events.find((e) => e.type === 'complete');
        expect(complete).toBeDefined();
        if (complete?.type !== 'complete') throw new Error('no complete');
        expect(complete.output.assessment.score).toBe(90);
        expect(complete.output.assessment.findings).toEqual(['a', 'b']);
        expect(complete.output.assessment.recommendation).toBe('rec');
        expect(complete.output.orchestration.engine).toBe('langgraph');
    });

    it('VERDICT BOUNDARY: status is derived from the score by the domain service, NOT the model', async () => {
        // Model emits status 'pass' but score is 45 → domain service must say 'fail'.
        const events = await collect(fakeStreamer({ score: 45, modelStatus: 'pass' }));
        const complete = events.find((e) => e.type === 'complete');
        if (complete?.type !== 'complete') throw new Error('no complete');
        expect(complete.output.assessment.status).toBe('fail');
    });

    it('clamps an out-of-range model score via toScore', async () => {
        const events = await collect(fakeStreamer({ score: 140 }));
        const complete = events.find((e) => e.type === 'complete');
        if (complete?.type !== 'complete') throw new Error('no complete');
        expect(complete.output.assessment.score).toBe(100);
        expect(complete.output.assessment.status).toBe('pass');
    });

    it('emits an error event (not a throw) when the graph yields no assessment', async () => {
        const streamer: QualityGraphStreamer = async function* () {
            const u: QualityGraphUpdate = { classifyIntent: { intent: 'audit' } };
            yield u;
            // no synthesis assessment
        };
        const events = await collect(streamer);
        const error = events.find((e) => e.type === 'error');
        expect(error).toBeDefined();
        expect(events.find((e) => e.type === 'complete')).toBeUndefined();
    });

    it('compacts a streamer error into an error event (P4)', async () => {
        const streamer: QualityGraphStreamer = async function* () {
            const u: QualityGraphUpdate = { classifyIntent: { intent: 'audit' } };
            yield u;
            throw new Error('graph exploded');
        };
        const events = await collect(streamer);
        const error = events.find((e) => e.type === 'error');
        if (error?.type !== 'error') throw new Error('expected error event');
        expect(error.message).toContain('graph exploded');
    });
});

describe('QualityOrchestrator.processStream — demo-first fast path', () => {
    const TRIAGE: QualityProcessInput = {
        query: 'what are the top quality issues I should address today?',
        threadId: 't-demo',
        userId: 'u-1',
    };

    async function collectFor(
        input: QualityProcessInput,
        streamer: QualityGraphStreamer
    ): Promise<QualityStreamEvent[]> {
        // Inject a no-op sleep so the paced demo fast-path runs instantly in tests.
        const orchestrator = new QualityOrchestrator({ graphStreamer: streamer, sleep: async () => {} });
        const events: QualityStreamEvent[] = [];
        await orchestrator.processStream(input, (e) => events.push(e));
        return events;
    }

    it('serves the curated demo for a recognized query WITHOUT invoking the graph (fast path)', async () => {
        let graphCalled = false;
        const spyStreamer: QualityGraphStreamer = async function* () {
            graphCalled = true;
            yield { classifyIntent: { intent: 'audit' } } as QualityGraphUpdate;
        };
        const events = await collectFor(TRIAGE, spyStreamer);
        // The graph (sub-agents + reasoning model) must be skipped entirely.
        expect(graphCalled).toBe(false);
        expect(events.find((e) => e.type === 'error')).toBeUndefined();
        const complete = events.find((e) => e.type === 'complete');
        if (complete?.type !== 'complete') throw new Error('expected complete');
        expect(complete.output.assessment.findings.length).toBeGreaterThan(0);
        // Score 71 → warn band (deterministic, not from the model).
        expect(complete.output.assessment.score).toBe(71);
        expect(complete.output.assessment.status).toBe('warn');
    });

    it('emits the full phase sequence ending in complete on the demo fast path', async () => {
        const spyStreamer: QualityGraphStreamer = async function* () {
            yield { classifyIntent: { intent: 'audit' } } as QualityGraphUpdate;
        };
        const events = await collectFor(TRIAGE, spyStreamer);
        const phases = events.filter((e) => e.type === 'phase').map((e) => (e as { phase: string }).phase);
        expect(phases).toEqual(['intake', 'classifying', 'gathering', 'synthesizing', 'complete']);
    });

    it('takes the live graph path for an UNrecognized query (real answer flows through)', async () => {
        const real = fakeStreamer({ score: 90, findings: ['real finding'], recommendation: 'real rec' });
        const events = await collectFor(INPUT, real); // 'audit the claims dataset' — no demo match
        const complete = events.find((e) => e.type === 'complete');
        if (complete?.type !== 'complete') throw new Error('expected complete');
        expect(complete.output.assessment.score).toBe(90);
        expect(complete.output.assessment.findings).toEqual(['real finding']);
    });

    it('still surfaces an error for an UNrecognized query with no assessment', async () => {
        const noAssessment: QualityGraphStreamer = async function* () {
            yield { classifyIntent: { intent: 'audit' } } as QualityGraphUpdate;
        };
        const events = await collectFor(INPUT, noAssessment); // 'audit the claims dataset' — no demo match
        expect(events.find((e) => e.type === 'error')).toBeDefined();
        expect(events.find((e) => e.type === 'complete')).toBeUndefined();
    });
});

