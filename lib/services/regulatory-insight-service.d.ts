/**
 * Regulatory Insight Service (Phase 5: Decomposition)
 *
 * Handles protocol validation, guideline alignment, and
 * AE signal prediction based on clinical data.
 * Satisfies SRP (F9) by separating compliance and clinical monitoring.
 */
export declare class RegulatoryInsightService {
    /**
     * Scans draft protocols against ICH/EMA/FDA guidances.
     */
    analyzeProtocolDraft(regulatoryBody: string): Promise<any>;
    /**
     * Early AE Signal Predictor (Pharmacovigilance).
     */
    predictAESignals(sensitivity: number): Promise<any>;
    /**
     * Advisory Board Theme Clustering.
     */
    clusterAdBoard(focus: string): Promise<any>;
}
export declare const regulatoryInsightService: RegulatoryInsightService;
//# sourceMappingURL=regulatory-insight-service.d.ts.map