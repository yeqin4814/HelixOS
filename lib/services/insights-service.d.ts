/**
 * Insights Service — Domain Facade (Phase 5: Decomposition)
 *
 * Provides a unified entry point for all organizational insights.
 * This service now acts as a "Thin Facade" (F9), delegating specific business
 * logic to domain-bounded services (Clinical, Commercial, Regulatory, MedTech).
 *
 * DESIGN RATIONALE:
 * - Maintains backward compatibility for existing consumers.
 * - Enforces Bounded Contexts by delegating implementation.
 */
export declare class InsightsService {
    clusterHCPs(): Promise<import("../domain/semantic-types").HCPCluster[]>;
    identifyTargets(): Promise<import("../domain/semantic-types").HCPProfile[]>;
    analyzePatientSentiment(d: string, k: string): Promise<any>;
    analyzeKOLImpact(l: string): Promise<any>;
    simulateBudgetImpact(ms: number): Promise<any>;
    summarizeCongress(c: string): Promise<any>;
    analyzePatientJourney(f: string): Promise<any>;
    analyzeCommercialLaunch(c: string, l: string): Promise<any>;
    analyzeTrialFeasibility(f: string, g: string): Promise<any>;
    analyzePTRS(m: string, s: string): Promise<any>;
    analyzeEnrollment(t: number, c: string): Promise<any>;
    analyzeSiteBurden(d: string): Promise<any>;
    analyzeProtocolDraft(rb: string): Promise<any>;
    predictAESignals(s: number): Promise<any>;
    clusterAdBoard(f: string): Promise<any>;
    analyzeDeviceUsability(did: string, it: string): Promise<{
        criticalFlaws: number;
        usabilityScore: string;
        topGripe: string;
        recommendation: string;
        workflow: {
            id: string;
            status: string;
            label: string;
            description: string;
        }[];
    }>;
    simulateHospitalValue(hid: string, p: string): Promise<{
        projectedSavings: string;
        losReduction: string;
        vacAlignment: string;
        recommendation: string;
    }>;
    predictDeviceMaintenance(ec: string): Promise<{
        failureRisk: string;
        predictedComponent: string;
        downtimeCostAvoided: string;
        recommendation: string;
    }>;
    identifyEvidenceGap(): Promise<{
        status: string;
    }>;
    estimateSyntheticControlArm(dm: string, ma: string): Promise<any>;
}
export declare const insightsService: InsightsService;
//# sourceMappingURL=insights-service.d.ts.map