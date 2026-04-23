import { FolderKanban, Clock, CheckCircle2, AlertCircle } from "lucide-react";

export interface EvidenceStudy {
    id: string;
    title: string;
    description: string;
    status: 'Active' | 'Draft' | 'Completed' | 'Alert';
    progress: number;
    lastModified: string;
    therapeuticArea: string;
    product: string;
    type: 'Regulatory' | 'Exploratory' | 'Payer';
}

export const MOCK_STUDIES: EvidenceStudy[] = [
    {
        id: "STUDY-001",
        title: "Daratumumab Community Durability",
        description: "Comparative effectiveness of Daratumumab vs SOC in community settings.",
        status: 'Active',
        progress: 65,
        lastModified: "2h ago",
        therapeuticArea: "Oncology",
        product: "Daratumumab",
        type: 'Regulatory'
    },
    {
        id: "STUDY-002",
        title: "Elderly OS Meta-Analysis",
        description: "Synthesizing real-world evidence for patients >75 years.",
        status: 'Active',
        progress: 32,
        lastModified: "5h ago",
        therapeuticArea: "Oncology",
        product: "Daratumumab",
        type: 'Exploratory'
    },
    {
        id: "STUDY-003",
        title: "Payer Value Framework v2",
        description: "Cost-effectiveness modeling for community clinics.",
        status: 'Alert',
        progress: 88,
        lastModified: "12m ago",
        therapeuticArea: "Oncology",
        product: "Daratumumab",
        type: 'Payer'
    }
];
