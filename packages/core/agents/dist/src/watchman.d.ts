export interface AssetStats {
    id: string;
    hoursSinceLastRun: number;
    expectedSLA: number;
}
export declare function getAssetStats(assetId: string): Promise<AssetStats>;
export declare function runWatchmanCheck(assetId: string): Promise<{
    status: string;
    severity: string;
    message: string;
}>;
//# sourceMappingURL=watchman.d.ts.map