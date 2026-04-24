import { TTEAnalysisResult, PayerDossier, PayerArchetype } from "../domain/semantic-types";
/**
 * Payer Value Synthesis (PVS) Service
 *
 * Transforms clinical evidence (TTE results) into economic value
 * propositions for different payer archetypes.
 */
export declare class PVSService {
    /**
     * Generates a Value Dossier based on clinical results and payer context.
     */
    generateDossier(clinicalResult: TTEAnalysisResult, archetype: PayerArchetype): Promise<PayerDossier>;
    private generateNarrative;
}
export declare const pvsService: PVSService;
//# sourceMappingURL=pvs-service.d.ts.map