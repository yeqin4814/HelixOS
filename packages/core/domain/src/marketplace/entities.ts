/**
 * Marketplace Asset Entity
 */
export interface MarketplaceAsset {
    id: string;
    title: string;
    vendor: string;
    type: 'EHR' | 'Claims' | 'Genomic' | 'Social' | 'Other';
    description: string;
    price: number;
    status: 'Available' | 'Licensed' | 'Pending';
    qualityScore?: number;
}

export type RequestStatus = "PENDING" | "APPROVED" | "REJECTED" | "ESCALATED";

/**
 * Access Request Entity
 */
export interface AccessRequest {
    id: string;
    assetId: string;
    assetName: string;
    requester: string;
    status: RequestStatus;
    reasoning: string[];
    justification?: string;
    timestamp: string;
    sla?: string;
    issueId?: string;
    approvedDuration?: string;
}

/**
 * Operational Issue Entity
 */
export interface Issue {
    id: string;
    title: string;
    sev: "Sev1" | "Sev2" | "Sev3";
    status: "Active" | "Investigating" | "Open" | "Resolved";
    time: string;
    domain: string;
    impact: "High" | "Medium" | "Low";
    sourceRequestId?: string;
}

/**
 * AI Model Access Request (Value Object)
 */
export interface ModelAccessRequest extends AccessRequest {
    isProvisioned: boolean;
    isCertified: boolean;
    driftLimit: number;
}

/**
 * Data Product Entity
 */
export interface DataProduct {
    id: string;
    title: string;
    domain: string;
    description: string;
    tier: "Gold" | "Silver" | "Bronze" | "Platinum";
    useCases: string[];
    sourceCount: number;
    certified: boolean;
    accessStatus: "None" | "Requested" | "Approved" | "Active" | "Draft" | "Published";
    lastUpdated?: string;
}

/**
 * Data Quality Metrics
 */
export interface DataQualityReport {
    score: number;
    metrics: { name: string; status: 'Pass' | 'Fail' | 'Warning'; value: string }[];
    summary: string;
}

/**
 * Lineage Node for Data Products
 */
export interface LineageNode {
    id: string;
    label: string;
    type: 'Source' | 'Product' | 'Transformation';
    children?: LineageNode[];
}
