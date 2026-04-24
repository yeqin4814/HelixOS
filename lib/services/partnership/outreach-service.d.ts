import { VendorId, OutreachTemplate } from './types';
/**
 * SOLID: Single Responsibility Principle (SRP)
 * Handles LLM interaction for communication templates and agendas.
 */
export declare class OutreachService {
    generateOutreachTemplate(vendorId: VendorId): Promise<OutreachTemplate>;
    suggestWorkshopAgenda(vendorId: VendorId): Promise<{
        vendorId: string;
        tracks: {
            title: string;
            focus: string;
            duration: string;
        }[];
        targetStakeholders: string[];
    }>;
}
export declare const outreachService: OutreachService;
//# sourceMappingURL=outreach-service.d.ts.map