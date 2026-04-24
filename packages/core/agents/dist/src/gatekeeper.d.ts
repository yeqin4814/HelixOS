export interface AccessRequest {
    userId: string;
    role: string;
    assetId: string;
    sensitivity: 'Low' | 'Medium' | 'High' | 'Critical';
}
export declare function assessAccessRisk(request: AccessRequest): Promise<{
    riskScore: number;
    decision: string;
    rationale: string;
}>;
//# sourceMappingURL=gatekeeper.d.ts.map