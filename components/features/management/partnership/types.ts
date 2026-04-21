export type VendorClassification = "Vendor" | "Preferred Vendor" | "Premier Vendor" | "Emerging Partner" | "Strategic Partner";
export type FunnelStage = "Define Needs" | "Strategy" | "Capability" | "Funding" | "Contract" | "Enablement";

export interface RadarPoint {
    subject: string;
    A: number;
    fullMark: number;
}

export interface VendorData {
    id: string;
    name: string;
    classification: VendorClassification;
    stage: FunnelStage;
    assets: number;
    sla: number;
    status: 'Optimal' | 'Growing' | 'At-Risk';
    score: number;
    productReadiness: number;
    partnershipReadiness: number;
    capabilities: string[];
    ecosystem: string[];
    valueGenerated: string;
    cost: string;
    sentiment: string;
    radar: RadarPoint[];
}

export interface FunnelStageConfig {
    stage: FunnelStage;
    desc: string;
}
