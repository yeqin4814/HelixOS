import { describe, test, expect } from 'vitest';
import { partnershipService } from './partnership-service';

describe('Partnership Intelligence & Outreach', () => {
    test('should generate tailored outreach email based on vendor gaps', async () => {
        const vendorId = 'ehr-03';
        const template = await partnershipService.generateOutreachTemplate(vendorId);

        expect(template.subject).toContain('Strategic Review');
        expect(template.body).toContain('Leadership Support');
        expect(template.body).toContain('NLP capabilities');
        expect(template.suggestedChannel).toBe('Email (Executive)');
    });

    test('should suggest workshop agenda correlating capability gaps', async () => {
        const vendorId = 'ehr-03';
        const agenda = await partnershipService.suggestWorkshopAgenda(vendorId);

        expect(agenda.tracks[0].title).toBe('Capability Alignment');
        expect(agenda.tracks[0].focus).toContain('NLP');
        expect(agenda.targetStakeholders).toContain('Chief Medical Officer');
    });

    test('should synchronize global partnership intelligence', async () => {
        const intel = await partnershipService.syncPartnershipIntelligence();

        expect(intel.globalHealthScore).toBeGreaterThan(0);
        expect(intel.topAlignmentGaps).toBeDefined();
        expect(intel.riskConciergeAdvisory).toContain('EHR-Link Networks');
    });
});
