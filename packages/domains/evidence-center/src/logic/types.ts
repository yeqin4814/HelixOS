import type { ComponentType } from "react";

export type StakeholderType = 'regulator' | 'payer' | 'hcp' | 'general' | 'guideline';

export interface IStakeholderConfig {
    type: StakeholderType;
    label: string;
    objectiveTitle: string;
    objectiveSubtitle: string;
    primaryGoal: string;
    capabilityHighlights: string[];
    primaryAgents: string[];
    complianceLevel: 'Strict' | 'Standard' | 'Clinical';
    color: string;
}

export interface EvidenceModeState {
    mode: StakeholderType | null;
    lastUpdated: string;
}

/**
 * Evidence Center Domain Types
 */

export type StudyStatus = "draft" | "active" | "review" | "completed";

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

export type WizardStepId = "hypothesis" | "simulation" | "analytics" | "data" | "governance" | "reporting";

export interface WizardStep {
    id: WizardStepId;
    label: string;
    icon: ComponentType<{ className?: string }>;
    sub: string;
}

export interface ProtocolVariant {
    name: string;
    scores: {
        normal: number;
        adv: number;
        meta: number;
    };
    total: number;
    highlight: string;
}

export interface TTEFramework {
    studyName: string;
    studyDescription: string;
    eligibilityCriteria: string[];
    exclusionCriteria: string[];
    intervention: string;
    comparator: string;
    outcome: string;
    causalEstimand: string;
}

export interface AgentGenerationResponse {
    response: string;
    conversationId: string;
    timestamp: string;
}

/**
 * Synthetic Data Types
 */

export interface Patient {
    id: string;
    gender: "male" | "female" | "other";
    birthDate: string;
    deceased: boolean;
    race: string;
    ethnicity: string;
    conditions: string[];
    medications: string[];
}

export interface SyntheticDataset {
    id: string;
    name: string;
    description: string;
    patientCount: number;
    lastGenerated: string;
    category: "Oncology" | "Cardiovascular" | "General" | "Rare Disease" | "Clinical/RWE";
    standards?: string[];
}

export interface StatisticalResult {
    testName: string;
    pValue: number;
    statistic: number;
    df?: number;
    interpretation: string;
    significance: "significant" | "not-significant";
}

/**
 * Marketplace Integration Types
 */
import type { BaseAsset } from "@/lib/domain/asset-types";

export interface DatasetRecommendation {
    asset: BaseAsset;
    matchScore: number;     // 0-100
    matchReason: string;
    overlapVariables: string[];
    missingVariables: string[];
    scientificRationale: string;
}

/**
 * Snapshot/Attrition Types
 */

export interface AttritionStep {
    label: string;
    description: string;
    remainingCount: number;
    attritionPercent: number; // 0-1
    isExclusion?: boolean;
}

export interface AttritionReport {
    originalCount: number;
    finalCount: number;
    steps: AttritionStep[];
}

/**
 * Feasibility Certificate Types
 */

export type PicoElement = "population" | "intervention" | "comparator" | "outcome";

export interface PICO {
    population: string;
    intervention: string;
    comparator: string;
    outcome: string;
    source?: string | null;
}

export interface FeasibilityCertificateData {
    studyId: string;
    studyTitle: string;
    generatedAt: string;
    datasetName: string;
    ffpScore: number; // 0-100
    ffpBreakdown: {
        clinical: number;
        technical: number;
        regulatory: number;
    };
    analyticSample: number;
    recommendation: "Go" | "No-Go" | "Review Required";
    rationale: string;
    criticalGaps: string[];
}

/**
 * Analytic Model Configuration
 */

export interface ModelParameter {
    name: string;
    type: "hyperparameter" | "covariate" | "stratification";
    value: string | number | boolean;
    description: string;
}

export interface AnalyticModelConfig {
    id: string;
    name: string;
    description: string;
    method: "PSM" | "IPTW" | "TMLE" | "G-Computation" | "Standardization";
    variables: {
        exposure: string;
        outcome: string;
        confounders: string[];
        mediators: string[];
    };
    parameters: ModelParameter[];
    status: "Draft" | "Ready" | "Validated";
}

/**
 * Unified Evidence Study Domain Model
 */

export type EvidenceStudyOrigin = "wizard" | "protocol_engine" | "protocol_engine_import";
export type EvidenceStudyStage = "intake" | "feasibility" | "analytic_design" | "execution_review" | "governance" | "reporting" | "completed";
export type EvidenceStudyStageStatus = "not_started" | "in_progress" | "completed" | "blocked";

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

export type StudyGrade = "exploratory" | "standard" | "regulatory";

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
