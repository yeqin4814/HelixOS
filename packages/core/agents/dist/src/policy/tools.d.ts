/**
 * Policy Agent — Tools
 */
export declare const policySearchTool: import("ai").Tool<any, {
    results: {
        id: string;
        name: string;
        type: string;
        status: string;
    }[];
    totalCount: number;
}>;
export declare const policyComplianceTool: import("ai").Tool<any, {
    policyId: any;
    compliantAssets: number;
    nonCompliantAssets: number;
    unknownAssets: number;
    complianceRate: number;
    lastChecked: string;
}>;
//# sourceMappingURL=tools.d.ts.map