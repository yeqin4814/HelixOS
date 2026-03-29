import { db } from "../db/index.js";
import { logger } from "../agents/voltagent-config.js";

/**
 * High-Integrity Terminology Broker 
 * Bridges local OMOP concepts with agentic semantic mapping capabilities.
 */
export class TerminologyBroker {
    private cache: Map<string, number> = new Map();

    /**
     * Resolve a source value to an OMOP standard concept ID
     */
    async resolveConceptId(sourceValue: string, domain?: string, vocabulary?: string): Promise<number> {
        const cacheKey = `${domain}:${vocabulary}:${sourceValue}`;
        if (this.cache.has(cacheKey)) return this.cache.get(cacheKey)!;

        // 1. Attempt Local DB lookup
        try {
            const localRes = await db.query(
                `SELECT concept_id FROM omop_concept WHERE concept_code = ? AND (domain_id = ? OR ? IS NULL)`,
                [sourceValue, domain || null, domain || null]
            ) as any[];
            
            if (localRes && localRes.length > 0) {
                const id = Number((localRes[0] as any).concept_id);
                this.cache.set(cacheKey, id);
                return id;
            }
        } catch (err) {
            logger.warn(`[TerminologyBroker] Local lookup failed for ${sourceValue}: ${err}`);
        }

        // 2. Fallback: Heuristic / Mock Mapping for pilot
        // In production, this would call out to ATHENA API or the Agentic Discovery Tools
        const heuristicRes = this.getHeuristicMapping(sourceValue);
        if (heuristicRes > 0) {
            this.cache.set(cacheKey, heuristicRes);
            return heuristicRes;
        }

        // 3. Fallback to 0 (No matching concept)
        return 0;
    }

    private getHeuristicMapping(code: string): number {
        const mappings: Record<string, number> = {
            'AF': 313217,    // Atrial Fibrillation (SNOMED: 49436004)
            'HTN': 320128,   // Essential hypertension (SNOMED: 59621000)
            'CAD': 317581,   // Coronary artery disease (SNOMED: 53741008)
            'DM2': 201820,   // Type 2 diabetes mellitus (SNOMED: 44054006)
            '8507': 8507,    // Male
            '8532': 8532,    // Female
            'M': 8507,
            'F': 8532
        };
        return mappings[code] || 0;
    }
}

export const terminologyBroker = new TerminologyBroker();
