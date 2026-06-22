/**
 * Regulatory Frame Registry (M8 §10 decision 1)
 *
 * Small, configurable registry of the regulatory frames a fitness verdict can
 * be gated against. Each frame declares the minimum intrinsic index it requires
 * and a template of mandatory requirements that act as deterministic hard gates
 * (see `calculateFitScore` FitProfile path).
 *
 * Pure data + a resolver — no React, no side-effects. Adding a frame is config,
 * not code: append an entry to `REGULATORY_FRAMES`.
 *
 * This replaces the `frameId: 'internal-sop'` literals that were previously
 * duplicated across the fit-assessment UI and tests (reviewer finding M2).
 */

import {
    toScore,
    type RegulatoryProfile,
} from './kernel';

export type RegulatoryFrameId = 'fda-rwe' | 'ema' | 'internal-sop';

/** A registry entry: the human label plus the gate inputs for a frame. */
export interface RegulatoryFrame {
    id: RegulatoryFrameId;
    label: string;
    /** Minimum intrinsic index the frame requires before fitness can be FIT/CONDITIONAL. */
    minimumIntrinsicIndex: number;
    /**
     * Mandatory requirement templates for the frame. `satisfied` defaults to
     * the template value; callers flip entries as evidence is gathered. An empty
     * list means the frame imposes no hard requirement gate.
     */
    mandatoryRequirements: ReadonlyArray<{ id: string; label: string; satisfied: boolean }>;
}

/**
 * The configurable frame registry. Ordered most→least strict by intrinsic
 * minimum. `internal-sop` is the safe default for un-mapped use cases.
 */
export const REGULATORY_FRAMES: Record<RegulatoryFrameId, RegulatoryFrame> = {
    'fda-rwe': {
        id: 'fda-rwe',
        label: 'FDA RWE',
        minimumIntrinsicIndex: 85,
        mandatoryRequirements: [
            { id: 'traceability', label: 'End-to-end data lineage', satisfied: false },
            { id: 'audit-trail', label: 'Immutable audit trail', satisfied: false },
        ],
    },
    ema: {
        id: 'ema',
        label: 'EMA',
        minimumIntrinsicIndex: 80,
        mandatoryRequirements: [
            { id: 'traceability', label: 'End-to-end data lineage', satisfied: false },
        ],
    },
    'internal-sop': {
        id: 'internal-sop',
        label: 'Internal SOP',
        minimumIntrinsicIndex: 70,
        mandatoryRequirements: [],
    },
};

/** The frame used when a requested frameId is not in the registry. */
export const DEFAULT_REGULATORY_FRAME_ID: RegulatoryFrameId = 'internal-sop';

export function isRegulatoryFrameId(id: string): id is RegulatoryFrameId {
    return id in REGULATORY_FRAMES;
}

/**
 * Resolve a `RegulatoryProfile` (the deterministic-gate input shape consumed by
 * `calculateFitScore`) from a registry frame id. Unknown ids fall back to the
 * default frame rather than throwing, so a stale/empty frameId never breaks the
 * UI — it degrades to the least-strict internal SOP.
 *
 * Pass `satisfiedRequirementIds` to mark specific mandatory requirements as met
 * (e.g. once lineage/audit evidence is gathered); omitted ids keep their
 * template `satisfied` value.
 */
export function resolveRegulatoryProfile(
    frameId: string,
    satisfiedRequirementIds: ReadonlyArray<string> = [],
): RegulatoryProfile {
    const frame = isRegulatoryFrameId(frameId)
        ? REGULATORY_FRAMES[frameId]
        : REGULATORY_FRAMES[DEFAULT_REGULATORY_FRAME_ID];

    const satisfied = new Set(satisfiedRequirementIds);

    return {
        frameId: frame.id,
        minimumIntrinsicIndex: toScore(frame.minimumIntrinsicIndex),
        mandatoryRequirements: frame.mandatoryRequirements.map((req) => ({
            ...req,
            satisfied: req.satisfied || satisfied.has(req.id),
        })),
    };
}
