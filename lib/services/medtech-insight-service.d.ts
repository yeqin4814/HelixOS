/**
 * MedTech Insight Service (Phase 5: Decomposition)
 *
 * Handles medical device domain insights: Usability,
 * hospital economic value, and predictive maintenance (IoT).
 * Satisfies SRP (F9) by separating hardware-software-UX.
 */
export declare class MedTechInsightService {
    /**
     * ISO 62366-1 Usability Analysis.
     */
    analyzeDeviceUsability(deviceId: string, iteration: string): Promise<{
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
    /**
     * Hospital VAC Committee Value Proposition.
     */
    simulateHospitalValue(hospitalId: string, procedure: string): Promise<{
        projectedSavings: string;
        losReduction: string;
        vacAlignment: string;
        recommendation: string;
    }>;
    /**
     * AI-driven IoT Predictive Maintenance.
     */
    predictDeviceMaintenance(equipmentClass: string): Promise<{
        failureRisk: string;
        predictedComponent: string;
        downtimeCostAvoided: string;
        recommendation: string;
    }>;
}
export declare const medTechInsightService: MedTechInsightService;
//# sourceMappingURL=medtech-insight-service.d.ts.map