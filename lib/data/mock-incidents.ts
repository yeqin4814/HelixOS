import { Incident } from "../types/incident";

export const MOCK_INCIDENTS: Incident[] = [
    {
        id: "INC-901",
        title: "Clinical Sample Attrition Deviation",
        severity: "Sev1",
        domain: "Clinical",
        status: "Active",
        detectedAt: "2026-02-28T14:24:00Z",
        rootCauseId: "LC-882",
        remediationProgress: 35
    },
    {
        id: "INC-902",
        title: "HCP Marketing Segmentation Bias Detected",
        severity: "Sev2",
        domain: "Commercial",
        status: "Investigating",
        detectedAt: "2026-02-28T10:15:00Z",
        rootCauseId: "LC-102",
        remediationProgress: 60
    },
    {
        id: "INC-903",
        title: "Durable Goods Supply Chain Lag",
        severity: "Sev3",
        domain: "Supply Chain",
        status: "Resolved",
        detectedAt: "2026-02-27T09:00:00Z",
        rootCauseId: "LC-441",
        remediationProgress: 100
    },
    {
        id: "INC-904",
        title: "Genomic Data Access Policy Violation",
        severity: "Sev1",
        domain: "R&D",
        status: "Active",
        detectedAt: "2026-02-28T16:45:00Z",
        rootCauseId: "PC-223",
        remediationProgress: 10
    },
    {
        id: "INC-905",
        title: "Claims Ingestion Pipeline Stall",
        severity: "Sev2",
        domain: "Commercial",
        status: "Investigating",
        detectedAt: "2026-02-28T12:30:00Z",
        rootCauseId: "PQ-771",
        remediationProgress: 45
    }
];
