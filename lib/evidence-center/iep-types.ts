import { StakeholderType } from "./types";

export interface ResearchQuestion {
    id: string;
    text: string;
    stakeholders: ('HCP' | 'Payer' | 'Regulator' | 'Guideline')[];
    priority: 'High' | 'Med' | 'Low';
    status: 'Open' | 'Addressed' | 'In Progress';
}

export interface EvidenceGap {
    id: string;
    title: string;
    description: string;
    category: 'Effectiveness' | 'Safety' | 'Unmet Need' | 'Care Gap' | 'Clinical Outcome';
    severity: 'High' | 'Med' | 'Low';
    questions: ResearchQuestion[];
    stakeholderFocus: StakeholderType[];
}

export interface EvidencePillar {
    id: string;
    name: string;
    description: string;
    gaps: EvidenceGap[];
}

export interface IntegratedEvidencePlan {
    id: string;
    therapeuticArea: string;
    product: string;
    version: string;
    status: 'Approved' | 'Draft';
    approvedAt: string;
    pillars: EvidencePillar[];
}
