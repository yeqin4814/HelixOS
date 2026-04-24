/**
 * Commercial Insight Service (Phase 5: Decomposition)
 *
 * Handles all commercial and launch domain insights: HCP targeting,
 * market sentiment, budget impact, and congress analysis.
 * Satisfies SRP (F9) by separating launch strategy from clinical/medtech.
 */
export declare class CommercialInsightService {
    /**
     * Clusters HCPs using the Repository Pattern (F11).
     */
    clusterHCPs(): Promise<import("../domain/semantic-types").HCPCluster[]>;
    /**
     * Identifies top HCP targets using the Repository Pattern (F11).
     */
    identifyTargets(): Promise<import("../domain/semantic-types").HCPProfile[]>;
    /**
     * Qualitative patient sentiment parser.
     */
    analyzePatientSentiment(dataSource: string, keyword: string): Promise<any>;
    /**
     * KOL Execution vs. Impact Matrix.
     */
    analyzeKOLImpact(lookback: string): Promise<any>;
    /**
     * Simulates Budget Impact on payers.
     */
    simulateBudgetImpact(marketShare: number): Promise<any>;
    /**
     * Congress & Literature Auto-Analyzer.
     */
    summarizeCongress(congress: string): Promise<any>;
    /**
     * Commercial Launch Trajectory Analysis.
     */
    analyzeCommercialLaunch(competitor: string, lookback: string): Promise<any>;
    /**
     * Patient Journey & Funnel Drop-off Analysis.
     */
    analyzePatientJourney(funnelStage: string): Promise<any>;
}
export declare const commercialInsightService: CommercialInsightService;
//# sourceMappingURL=commercial-insight-service.d.ts.map