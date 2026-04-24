import { VendorId, TA, PartnershipScore, SentimentResult } from './partnership/types';
/**
 * SOLID: Single Responsibility Principle (SRP) & Facade Pattern
 * This service acts as a unified coordinator, delegating to focused domain services.
 */
export declare class PartnershipService {
    calculateScore(vendorId: VendorId): Promise<PartnershipScore>;
    scanSentiment(vendorId: VendorId): Promise<SentimentResult>;
    mapTADataNeeds(ta: TA): Promise<{
        ta: string;
        needs: {
            category: string;
            need: string;
            priority: string;
        }[];
        alignedVendors: string[];
    }>;
    traceEcosystem(vendorId: VendorId): Promise<{
        vendorId: string;
        partners: {
            name: string;
            role: string;
            strength: string;
        }[];
        ecosystemReach: number;
    }>;
    generateOutreachTemplate(vendorId: VendorId): Promise<import("./partnership-service").OutreachTemplate>;
    suggestWorkshopAgenda(vendorId: VendorId): Promise<{
        vendorId: string;
        tracks: {
            title: string;
            focus: string;
            duration: string;
        }[];
        targetStakeholders: string[];
    }>;
    syncPartnershipIntelligence(): Promise<{
        globalHealthScore: number;
        topAlignmentGaps: string[];
        riskConciergeAdvisory: string;
    }>;
    identifyCapabilityGaps(vendorId: VendorId): Promise<{
        vendorId: VendorId;
        gaps: import("./partnership-service").CapabilityGap[];
        recommendation: string;
    }>;
}
export declare const partnershipService: PartnershipService;
export * from './partnership/types';
//# sourceMappingURL=partnership-service.d.ts.map