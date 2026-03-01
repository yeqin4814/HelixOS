/**
 * Incident Domain Types
 */

export type IncidentSeverity = "Sev1" | "Sev2" | "Sev3";
export type IncidentStatus = "Active" | "Investigating" | "Resolved";

export interface Incident {
    id: string;
    title: string;
    severity: IncidentSeverity;
    domain: "Clinical" | "Commercial" | "R&D" | "Supply Chain";
    status: IncidentStatus;
    detectedAt: string;
    rootCauseId?: string;
    remediationProgress: number; // 0-100
}

export interface IncidentKPIs {
    openTotal: number;
    sev1Count: number;
    avgTTR: string; // e.g., "1.4h"
    remediationRate: string; // e.g., "98%"
}
