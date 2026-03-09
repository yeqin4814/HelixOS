import { TTEAnalysisResult, PayerDossier, PayerArchetype } from "../domain/semantic-types";

/**
 * Payer Value Synthesis (PVS) Service
 * 
 * Transforms clinical evidence (TTE results) into economic value 
 * propositions for different payer archetypes.
 */
export class PVSService {

    /**
     * Generates a Value Dossier based on clinical results and payer context.
     */
    async generateDossier(clinicalResult: TTEAnalysisResult, archetype: PayerArchetype): Promise<PayerDossier> {
        console.log(`[PVS SERVICE] Synthesizing Value Dossier for archetype: ${archetype}`);

        // 1. Calculate Simulated ICER based on clinical efficacy (n_final / n_initial)
        // High efficacy (low attrition) -> Lower ICER (better value)
        const efficacyRatio = clinicalResult.n_final / clinicalResult.n_initial;
        const baseIcer = 50000; // $/QALY
        const icer = Math.floor(baseIcer / (efficacyRatio > 0.8 ? 1.2 : 0.8));

        // 2. Derive Value Proposition Level
        const valueProp = icer < 45000 ? 'High' : icer < 60000 ? 'Moderate' : 'Low';

        // 3. Generate Archetype-Specific Narrative
        const narrative = this.generateNarrative(archetype, clinicalResult, icer);

        // 4. Calculate evidence confidence
        const evidenceConfidence = clinicalResult.status === 'Complete' ? 0.85 : 0.40;

        return {
            id: `dossier_${Math.random().toString(36).slice(2, 9)}`,
            blueprintId: clinicalResult.blueprintId,
            archetype,
            valueProp,
            icer,
            rebateForecast: archetype === 'Commercial' ? "15-20%" : "N/A (National/Single-Payer)",
            narrative,
            evidenceConfidence
        };
    }

    private generateNarrative(archetype: PayerArchetype, result: TTEAnalysisResult, icer: number): string {
        const efficacyNote = result.n_final > 50 ? "robust clinical evidence" : "preliminary signals";

        switch (archetype) {
            case 'Single-Payer':
                return `For Single-Payer systems, this intervention demonstrates a ${efficacyNote} with an ICER of $${icer}. This suggests a sustainable total-cost-of-care profile by reducing long-term hospital readmissions.`;
            case 'Commercial':
                return `Commercial payers can expect high alignment with formulary Tier 2 placement. The ${efficacyNote} suggests significant differentiation from standard-of-care, supported by a projected rebate framework of 15%.`;
            case 'National':
                return `At a national level, the budget impact is mitigated by the significant reduction in chronic management costs. The ${efficacyNote} provides the necessary rigor for national guideline inclusion.`;
            case 'Specialty-Pharmacy':
                return `Specialty pharmacies will benefit from the high adherence profile indicated by the low attrition rate of ${result.attritionForecast}.`;
            default:
                return "General value proposition generated based on clinical results.";
        }
    }
}

export const pvsService = new PVSService();
