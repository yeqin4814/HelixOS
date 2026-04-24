import { scoringController } from './partnership/scoring-controller';
import { outreachService } from './partnership/outreach-service';
import { discoveryService } from './partnership/discovery-service';
/**
 * SOLID: Single Responsibility Principle (SRP) & Facade Pattern
 * This service acts as a unified coordinator, delegating to focused domain services.
 */
export class PartnershipService {
    async calculateScore(vendorId) {
        return scoringController.calculateScore(vendorId);
    }
    async scanSentiment(vendorId) {
        return discoveryService.scanSentiment(vendorId);
    }
    async mapTADataNeeds(ta) {
        return discoveryService.mapTADataNeeds(ta);
    }
    async traceEcosystem(vendorId) {
        return discoveryService.traceEcosystem(vendorId);
    }
    async generateOutreachTemplate(vendorId) {
        return outreachService.generateOutreachTemplate(vendorId);
    }
    async suggestWorkshopAgenda(vendorId) {
        return outreachService.suggestWorkshopAgenda(vendorId);
    }
    async syncPartnershipIntelligence() {
        return scoringController.syncPartnershipIntelligence();
    }
    async identifyCapabilityGaps(vendorId) {
        return discoveryService.identifyCapabilityGaps(vendorId);
    }
}
export const partnershipService = new PartnershipService();
export * from './partnership/types';
//# sourceMappingURL=partnership-service.js.map