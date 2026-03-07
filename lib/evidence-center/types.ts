import type { ComponentType } from "react";

export type StakeholderType = 'regulator' | 'payer' | 'hcp' | 'general';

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

export type WizardStepId = "design" | "analytics" | "data" | "governance" | "reporting";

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
