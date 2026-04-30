import { StakeholderType } from "./types";

export interface ResearchQuestion {
    id: string;
    text: string;
    stakeholders: ('HCP' | 'Payer' | 'Regulator' | 'Guideline')[];
    priority: 'High' | 'Med' | 'Low';
    status: 'Open' | 'Addressed' | 'In Progress';
}

export interface Proposal {
    id: string;
    type: 'Study Design' | 'Meta-Analysis' | 'RWD Analysis' | 'Evidence Enrichment';
    title: string;
    description: string;
    impact: 'Critical' | 'High' | 'Med' | 'Low';
    effort: 'High' | 'Med' | 'Low';
}

export interface EvidenceGap {
    id: string;
    title: string;
    description: string;
    category: 'Effectiveness' | 'Safety' | 'Unmet Need' | 'Care Gap' | 'Clinical Outcome';
    severity: 'High' | 'Med' | 'Low';
    questions: ResearchQuestion[];
    stakeholderFocus: StakeholderType[];
    proposals?: Proposal[];
}

export interface EvidencePillar {
    id: string;
    name: string;
    description: string;
    gaps: EvidenceGap[];
    coverage?: number;
}

export interface AgentInsight {
    id: string;
    text: string;
    priority: 'Critical' | 'High' | 'Med';
    module: string;
}

export interface IntegratedEvidencePlan {
    id: string;
    therapeuticArea: string;
    product: string;
    version: string;
    status: 'Approved' | 'Draft';
    approvedAt: string;
    pillars: EvidencePillar[];
    agentInsights?: AgentInsight[];
}
