import type { ComponentType } from "react";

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
