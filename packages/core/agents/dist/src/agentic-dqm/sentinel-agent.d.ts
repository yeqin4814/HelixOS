export interface SentinelResult {
    status: 'CLEAN' | 'WARNING' | 'QUARANTINE' | 'BLOCKED';
    phiDetected: boolean;
    phiColumns: string[];
    semanticIssues: string[];
    profilingSummary: string;
    confidence: number;
}
export interface IngestionMetadata {
    tableName: string;
    rowCount: number;
    columns: string[];
    sampleData: any[];
}
/**
 * Strategy for screening ingestion data.
 */
export interface ScreeningStrategy {
    shouldBypass(metadata: IngestionMetadata): boolean;
    getBypassResult(): SentinelResult;
}
/**
 * Default Strategy for E2E Tests.
 */
export declare class E2EBypassStrategy implements ScreeningStrategy {
    shouldBypass(metadata: IngestionMetadata): boolean;
    getBypassResult(): SentinelResult;
}
/**
 * The Sentinel: Ingestion Hygiene & PHI Detection
 * SOLID Hardened Version
 */
export declare class SentinelAgent {
    private readonly model;
    private readonly strategy;
    constructor(model?: any, strategy?: ScreeningStrategy);
    private buildPrompt;
    runCheck(metadata: IngestionMetadata): Promise<SentinelResult>;
}
//# sourceMappingURL=sentinel-agent.d.ts.map