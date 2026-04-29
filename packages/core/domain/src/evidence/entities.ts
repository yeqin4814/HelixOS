/**
 * Evidence Center Domain Entities (Hexagonal Architecture)
 * 
 * Core business models independent of frameworks and persistence.
 */

export type StudyStatus = "draft" | "active" | "review" | "completed";
export type StakeholderType = 'regulator' | 'payer' | 'hcp' | 'general' | 'guideline';

export interface Study {
    id: string;
    title: string;
    description: string;
    status: StudyStatus;
    phase: string;
    owner: string;
    population: string;
    updated: string;
    created: string;
}

export type PicoElement = "population" | "intervention" | "comparator" | "outcome";

export interface PICO {
    population: string;
    intervention: string;
    comparator: string;
    outcome: string;
    source?: string | null;
}

export type EvidenceStudyOrigin = "wizard" | "protocol_engine" | "protocol_engine_import";
export type EvidenceStudyStage = "intake" | "feasibility" | "analytic_design" | "execution_review" | "governance" | "reporting" | "completed";
export type EvidenceStudyStageStatus = "not_started" | "in_progress" | "completed" | "blocked";
export type StudyGrade = "exploratory" | "standard" | "regulatory";

export interface EvidenceStudyArtifact {
    id: string;
    type: string;
    title?: string;
    name?: string;
    status?: "draft" | "completed" | "archived";
    updatedAt?: string;
    uri?: string;
    source: "mock" | "generated" | "imported" | "pushed" | "manual";
    metadata?: Record<string, unknown>;
}

export interface EvidenceStudyGate {
    requiredArtifacts: string[];
    completedChecks: string[];
    lockedReason: string | null;
}

export interface EvidenceStudy {
    id: string;
    title: string;
    description: string;
    origin: EvidenceStudyOrigin;
    grade?: StudyGrade;
    linkedProtocolId?: string;
    status: StudyStatus;
    stage: EvidenceStudyStage;
    stageStatus: EvidenceStudyStageStatus;
    owner: string;
    updatedAt: string;
    createdAt: string;
    artifacts: EvidenceStudyArtifact[];
    gateChecks: Partial<Record<EvidenceStudyStage, EvidenceStudyGate>>;
    provenance: Record<string, {
        type: "mock" | "generated" | "imported" | "approved";
        sourceId?: string;
        timestamp: string;
    }>;
    pushback: {
        eligible: boolean;
        lastImportedAt?: string | null;
        lastPushedAt: string | null;
    };
}
