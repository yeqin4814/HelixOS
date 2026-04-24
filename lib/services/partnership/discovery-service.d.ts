import { VendorId, TA, SentimentResult, CapabilityGap } from './types';
/**
 * SOLID: Single Responsibility Principle (SRP)
 * Handles knowledge extraction from ecosystem data.
 */
export declare class DiscoveryService {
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
    identifyCapabilityGaps(vendorId: VendorId): Promise<{
        vendorId: VendorId;
        gaps: CapabilityGap[];
        recommendation: string;
    }>;
}
export declare const discoveryService: DiscoveryService;
//# sourceMappingURL=discovery-service.d.ts.map