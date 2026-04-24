export type RequestStatus = "PENDING" | "APPROVED" | "REJECTED" | "ESCALATED";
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
 * Value Object: ModelAccessRequest
 * Encapsulates the specific access lifecycle for AI assets.
 */
export interface ModelAccessRequest extends AccessRequest {
    isProvisioned: boolean;
    isCertified: boolean;
    driftLimit: number;
}
//# sourceMappingURL=marketplace.d.ts.map