/**
 * Clinical Insight Service (Phase 5: Decomposition)
 *
 * Handles all clinical trial domain insights: Site selection, feasibility,
 * survival model projections (PTRS), and protocol burden analysis.
 * Satisfies SRP (F9) by decoupling from commercial and medtech domains.
 */
export declare class ClinicalInsightService {
    /**
     * Trial Feasibility & Site Selection logic.
     */
    analyzeTrialFeasibility(cohortFilters: string, geography: string): Promise<any>;
    /**
     * Probability of Technical & Regulatory Success (PTRS)
     */
    analyzePTRS(moleculeClass: string, studyPhase: string): Promise<any>;
    /**
     * Dynamic Enrollment Forecaster.
     */
    analyzeEnrollment(targetVolume: number, competitionFactor: string): Promise<any>;
    /**
     * Protocol Site Burden Quantifier.
     */
    analyzeSiteBurden(decentralizationFocus: string): Promise<any>;
}
export declare const clinicalInsightService: ClinicalInsightService;
//# sourceMappingURL=clinical-insight-service.d.ts.map