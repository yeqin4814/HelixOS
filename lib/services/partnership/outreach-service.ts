import { VendorId, OutreachTemplate } from './types';

/**
 * SOLID: Single Responsibility Principle (SRP)
 * Handles LLM interaction for communication templates and agendas.
 */
export class OutreachService {
    async generateOutreachTemplate(vendorId: VendorId): Promise<OutreachTemplate> {
        return {
            vendorId,
            subject: `Strategic Review: Partnership Performance & TA Alignment`,
            body: `Dear Partner,\n\nOur recent internal audit shows identified gaps in Leadership Support and specific NLP capabilities required for our Oncology portfolio. We value our collaboration and would like to invite you to a strategic review workshop to align on a remediation roadmap...`,
            suggestedChannel: "Email (Executive)"
        };
    }

    async suggestWorkshopAgenda(vendorId: VendorId) {
        return {
            vendorId,
            tracks: [
                { title: "Capability Alignment", focus: "NLP & Tokenization Bridge", duration: "90m" },
                { title: "Leadership Synchronization", focus: "SLA Commitments & Governance", duration: "60m" }
            ],
            targetStakeholders: ["Chief Medical Officer", "Head of Data Partnerships", "IT Platform Lead"]
        };
    }
}

export const outreachService = new OutreachService();
