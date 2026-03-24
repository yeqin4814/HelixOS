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
    },
    {
        id: 'sig_003',
        title: 'Ergonomic Friction Detected: DEV-982-S',
        narrative: 'Post-simulator analysis identifies a 22% failure rate in high-precision suturing tasks for the robotic spinal prototype. Root cause analysis points to foot-pedal resistance inconsistencies across female surgeon demographics.',
        zone: 'MedTech R&D',
        confidence: 'High',
        severity: 'Critical',
        statSig: 0.99,
        timestamp: new Date().toISOString(),
        pico: {
            population: 'Female Surgeons (Robotic-Assisted Spinal)',
            intervention: 'Prototype V2 (High Tension)',
            comparator: 'Historic Baseline (Manual)',
            outcome: 'Suturing Precision Efficiency'
        },
        metrics: [
            { label: 'Friction Score', value: '82/100', change: '+22%', trend: 'up' },
            { label: 'Task Time', value: '410s', change: '+15s', trend: 'up' }
        ]
    },
    {
        id: 'sig_004',
        title: 'VAC Approval Blockage: Tier 2 Networks',
        narrative: 'Predictive modeling identifies 4 Value Analysis Committees (VAC) in the Midwest likely to decline the TAVR-2 device due to insufficient evidence of long-term outpatient survival. Targeted budget-impact simulation recommended.',
        zone: 'MedTech Commercial',
        confidence: 'Medium',
        severity: 'Warning',
        statSig: 0.88,
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        pico: {
            population: 'Midwest Regional Health Networks (Tier 2)',
            intervention: 'TAVR-2 Heart Valve',
            comparator: 'Standard-of-Care (Surgical)',
            outcome: 'VAC Success Probability'
        },
        metrics: [
            { label: 'Approval Odds', value: '42%', change: '-18%', trend: 'down' },
            { label: 'Payer Resistance', value: 'High', change: 'N/A', trend: 'stable' }
        ]
    }
];
