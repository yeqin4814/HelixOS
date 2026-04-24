export type VendorId = string;
export type TA = string;
export interface PartnershipScore {
    vendorId: VendorId;
    score: number;
    dimensions: Array<{
        subject: string;
        A: number;
        fullMark: number;
    }>;
    status: "OPTIMAL" | "GROWING" | "AT_ RISK";
    nextReview: string;
}
export interface SentimentResult {
    vendorId: VendorId;
    sentimentScore: number;
    evidence: string[];
    riskFactors: string[];
}
export interface CapabilityGap {
    capability: string;
    impact: "HIGH" | "STRATEGIC" | "MEDIUM" | "LOW";
    workaround: string;
}
export interface OutreachTemplate {
    vendorId: VendorId;
    subject: string;
    body: string;
    suggestedChannel: string;
}
//# sourceMappingURL=types.d.ts.map