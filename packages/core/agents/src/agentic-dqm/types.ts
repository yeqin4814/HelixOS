/**
 * Quality value-object primitives now live in the quality domain kernel
 * (reviewer finding M1 — domain owns them; this agents module re-exports them
 * for its consumers, inverting the previous domain→agents dependency). Import
 * sites across the app that use `@/packages/core/agents/src/agentic-dqm/types`
 * continue to work unchanged via these re-exports.
 */
import {
    toScore,
    toDatasetId,
    INTRINSIC_DIMENSIONS,
} from '@/lib/domain/quality/kernel';
import type {
    Score,
    DatasetId,
    MeasurementState,
    IntrinsicDimension,
    FitProfile,
    RegulatoryProfile,
} from '@/lib/domain/quality/kernel';

export { toScore, toDatasetId, INTRINSIC_DIMENSIONS };
export type {
    Score,
    DatasetId,
    MeasurementState,
    IntrinsicDimension,
    FitProfile,
    RegulatoryProfile,
};

export type DQMRequestType = 'INGESTION' | 'FIT_CHECK' | 'CHAT';

export interface ChatPayload {
    message: string;
    context: {
        userRole: string;
        currentProject: string;
    };
}

export interface FitCheckPayload {
    datasetId: DatasetId;
    stage: string;
}

export type AgenticDQMRequest =
    | { type: 'CHAT'; payload: ChatPayload }
    | { type: 'FIT_CHECK'; payload: FitCheckPayload }
    | { type: 'INGESTION'; payload: any }; // Ingestion payload remains flexible for now

export interface AssessmentResult {
    datasetId: DatasetId;
    datasetName: string;
    fitScore: Score;
    verdict: 'FIT' | 'CONDITIONAL' | 'UNFIT';
    dimensionScores: {
        // Tier 1 intrinsic dimensions only. `bias`/`granularity` were removed in
        // Phase 0d — they are fit-for-purpose concepts and now live on `fitProfile`.
        // `timeliness`/`completeness` are two of the nine intrinsic dimensions and
        // remain required for back-compat with existing consumers.
        timeliness: Score;
        completeness: Score;
        accuracy?: Score;
        validity?: Score;
        uniqueness?: Score;
        consistency?: Score;
        traceability?: Score;
        clarity?: Score;
        availability?: Score;
    };
    /**
     * Phase 0a — per-dimension measurement provenance. An absent entry or
     * `'unmeasured'` means "not yet measured" and must NOT be treated as a
     * score of 0 by the Intrinsic Index (Phase 0e).
     */
    measurementStates?: Partial<Record<IntrinsicDimension, MeasurementState>>;
    /**
     * Phase 0b/0c — Tier 2 fit-for-purpose profile for the use case this
     * assessment was computed against. Optional during migration; becomes the
     * canonical home for `bias`/`granularity` once Phase 0d removes them from
     * `dimensionScores`.
     */
    fitProfile?: FitProfile;
    reasoning: string[];
    risks: string[];
}

export type AgentName = 'Sentinel' | 'Semantic' | 'Auditor' | 'Broker';

export interface AgenticDQMResponse {
    agent: AgentName;
    result: any; // Result payload remains any to support polymorphic agent outputs
    timestamp: string;
}

export interface DQMAssessmentAsset {
    id: string;
    name: string;
    stage: string;
    rowCount: number;
    riskLevel: string;
}
