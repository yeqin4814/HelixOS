export async function getAssetStats(assetId) {
    // Mocking asset stats
    const mockStats = {
        '1': { id: '1', hoursSinceLastRun: 1, expectedSLA: 24 },
        '2': { id: '2', hoursSinceLastRun: 25, expectedSLA: 24 },
    };
    return mockStats[assetId] || { id: assetId, hoursSinceLastRun: 0, expectedSLA: 24 };
}
export async function runWatchmanCheck(assetId) {
    const stats = await getAssetStats(assetId);
    if (stats.hoursSinceLastRun > stats.expectedSLA) {
        return {
            status: 'ANOMALY',
            severity: 'critical',
            message: `SLA Breach: Asset ${assetId} has not been updated for ${stats.hoursSinceLastRun} hours (Target: ${stats.expectedSLA}h)`
        };
    }
    return { status: 'HEALTHY', severity: 'info', message: 'Asset ingestion within expected SLA' };
}
//# sourceMappingURL=watchman.js.map