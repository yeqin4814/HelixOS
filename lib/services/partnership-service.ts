import { scoringController } from './partnership/scoring-controller';
import { outreachService } from './partnership/outreach-service';
import { discoveryService } from './partnership/discovery-service';
import { VendorId, TA, PartnershipScore, SentimentResult } from './partnership/types';

/**
 * SOLID: Single Responsibility Principle (SRP) & Facade Pattern
 * This service acts as a unified coordinator, delegating to focused domain services.
 */

export class PartnershipService {
    async calculateScore(vendorId: VendorId): Promise<PartnershipScore> {
        return scoringController.calculateScore(vendorId);
    }

    async scanSentiment(vendorId: VendorId): Promise<SentimentResult> {
        return discoveryService.scanSentiment(vendorId);
    }

    async mapTADataNeeds(ta: TA) {
        return discoveryService.mapTADataNeeds(ta);
    }

    async traceEcosystem(vendorId: VendorId) {
        return discoveryService.traceEcosystem(vendorId);
    }

    async generateOutreachTemplate(vendorId: VendorId) {
        return outreachService.generateOutreachTemplate(vendorId);
    }

    async suggestWorkshopAgenda(vendorId: VendorId) {
        return outreachService.suggestWorkshopAgenda(vendorId);
    }

    async syncPartnershipIntelligence() {
        return scoringController.syncPartnershipIntelligence();
    }

    async identifyCapabilityGaps(vendorId: VendorId) {
        return discoveryService.identifyCapabilityGaps(vendorId);
    }
}

export const partnershipService = new PartnershipService();
export * from './partnership/types';

