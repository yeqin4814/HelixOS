import { VendorId, PartnershipScore } from './types';
/**
 * SOLID: Single Responsibility Principle (SRP)
 * Handles ONLY the quantitative scoring and health-check logic.
 */
export declare class ScoringController {
    /**
     * SOLID: Open/Closed Principle (OCP)
     * Scoring algorithms can be injected or configured.
     */
    calculateScore(vendorId: VendorId): Promise<PartnershipScore>;
    syncPartnershipIntelligence(): Promise<{
        globalHealthScore: number;
        topAlignmentGaps: string[];
        riskConciergeAdvisory: string;
    }>;
}
export declare const scoringController: ScoringController;
//# sourceMappingURL=scoring-controller.d.ts.map