export interface FitForPurposeResult {
    verdict: 'FIT' | 'CONDITIONAL' | 'UNFIT';
    score: number;
    reasoning: string[];
    risks: string[];
    recommendation: string;
}
export interface UseCaseContext {
    intent: string;
    requirements: {
        freshness?: string;
        completeness?: string;
        grain?: string;
    };
}
export interface AssetProfile {
    name: string;
    rowCount: number;
    columns: string[];
    sampleData?: any[];
    metadata: any;
    qualityStats: any;
    lineage: any;
}
/**
 * The Use-Case Auditor: Fit-for-Purpose Assessment
 * Responsibilities:
 * 1. Evaluate if data is "Good Enough" for a specific intent
 * 2. Detect Contextual Quality failures (e.g. Bias, Latency)
 * 3. Issue a Verdict (Fit/Unfit)
 */
export declare function runFitForPurposeCheck(intent: string, assetProfile: AssetProfile): Promise<FitForPurposeResult>;
//# sourceMappingURL=use-case-auditor-agent.d.ts.map