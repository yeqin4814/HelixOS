import { BrainCircuit, Activity, Globe, Scale } from "lucide-react";
import React from "react";

export type SignalConfidence = 'High' | 'Medium' | 'Low';
export type SignalSeverity = 'Critical' | 'Warning' | 'Info';

export interface InsightSignal {
    id: string;
    title: string;
    narrative: string;
    zone: string;
    confidence: SignalConfidence;
    severity: SignalSeverity;
    statSig: number; // e.g. 0.98
    timestamp: string;
    pico?: {
        population: string;
        intervention: string;
        comparator: string;
        outcome: string;
    };
    metrics: {
        label: string;
        value: string;
        change: string;
        trend: 'up' | 'down' | 'stable';
    }[];
}

export const MOCK_SIGNALS: InsightSignal[] = [
    {
        id: 'sig_001',
        title: 'Unexpected Switch Rate: Oncology Segment',
        narrative: 'AI Agents detected a 14% deviation in switch-to-competitor rates for Stage IV NSCLC patients in the Northeast region. Predictive modeling suggests a linkage to recent payer policy shifts in regional health systems.',
        zone: 'Commercial Insights',
        confidence: 'High',
        severity: 'Critical',
        statSig: 0.98,
        timestamp: new Date().toISOString(),
        pico: {
            population: 'Stage IV NSCLC Patients (Northeast US)',
            intervention: 'Standard First-Line Immunotherapy',
            comparator: 'Regional Competitor B',
            outcome: 'Treatment Switch Rate'
        },
        metrics: [
            { label: 'Switch Rate', value: '24.2%', change: '+14.1%', trend: 'up' },
            { label: 'Patient Count', value: '2,450', change: '-201', trend: 'down' }
        ]
    },
    {
        id: 'sig_002',
        title: 'Recruitment Alpha: Psoriasis Trial',
        narrative: 'Real-world data comparison identifies an untapped patient cluster in the Southeast with high eligibility scores for the upcoming Phase III Psoriasis study. Transitioning recruitment focus could accelerate enrollment by 3 months.',
        zone: 'Clinical Development',
        confidence: 'High',
        severity: 'Warning',
        statSig: 0.95,
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        pico: {
            population: 'Moderate-to-Severe Psoriasis Patients',
            intervention: 'Experimental Biologic X',
            comparator: 'Observation',
            outcome: 'Enrollment Velocity'
        },
        metrics: [
            { label: 'Identified Pool', value: '1,280', change: '+12%', trend: 'up' },
            { label: 'Est. Acceleration', value: '88 Days', change: 'N/A', trend: 'stable' }
        ]
    }
];
