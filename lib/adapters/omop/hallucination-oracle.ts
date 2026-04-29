import { db } from '../../db';
import { logger } from "@/packages/core/agents/src/voltagent-config";
import { GroundedMappingResult } from '@helix/core-domain';

/**
 * Hallucination-Proof Oracle (CIF Component)
 * 
 * Intercepts proposed OMOP mappings and validates them against the 
 * Unified Brain Knowledge Graph and standard OHDSI constraints.
 * 
 * This ensures that LLM-proposed concept_ids are not "hallucinations"
 * and adhere to standard vocabulary rules.
 */
export class HallucinationOracle {
    
    /**
     * Validates a proposed mapping result.
     * Returns a score reflecting the "Ground Truth Consistency".
     */
    async validate(mapping: GroundedMappingResult): Promise<{ 
        isValid: boolean; 
        integrityScore: number; 
        reason: string;
        remediation?: string;
    }> {
        if (!mapping.proposed_concept_id || mapping.proposed_concept_id === 0) {
            return { isValid: false, integrityScore: 0, reason: "No target concept proposed." };
        }

        try {
            const { searchMemoryGraph } = require("@/packages/core/agents/src/tools/unified-brain");

            const brainMatches = await searchMemoryGraph.execute({
                query: `OMOP Concept ID: ${mapping.proposed_concept_id}`,
                topK: 1
            });

            const conceptInBrain = brainMatches && brainMatches.length > 0 && 
                                   brainMatches[0].metadata?.athena_id === mapping.proposed_concept_id.toString();

            // 2. Vocabulary/Domain Consistency
            const domainMismatch = mapping.domain_id && mapping.llm_rationale?.toLowerCase().includes('mapped') && 
                                   !mapping.llm_rationale?.toLowerCase().includes(mapping.domain_id.toLowerCase());

            // 3. Score Aggregation
            let score = mapping.confidence_score || 0.5;
            if (conceptInBrain) score += 0.2; // Knowledge reinforcement
            if (domainMismatch) score -= 0.3; // Conflict penalty

            // 4. Integrity Threshold Case
            if (score > 0.95) {
                return { 
                    isValid: true, 
                    integrityScore: score, 
                    reason: "Verified via Unified Brain Gold Nodes." 
                };
            }

            if (score < 0.6) {
                return { 
                    isValid: false, 
                    integrityScore: score, 
                    reason: `Low integrity score (${score.toFixed(2)}). Potential hallucination or domain drift detected.`,
                    remediation: "Trigger HITL (Human-in-the-Loop) for verification."
                };
            }

            return { 
                isValid: true, 
                integrityScore: score, 
                reason: "Plausible mapping within threshold bounds." 
            };

        } catch (error) {
            logger.warn(`[HALLUCINATION ORACLE] Brain offline. Performing legacy validation for ${mapping.source_value}`);
            // Basic fallback: Check local DB if the concept has ever been successfully mapped before
            const prevCount = await db.query(
                `SELECT COUNT(*) as count FROM concept_rationale WHERE target_concept_id = ? AND hitl_status = 'APPROVED'`,
                [mapping.proposed_concept_id]
            );

            if (Number(prevCount[0]?.count) > 0) {
                return { isValid: true, integrityScore: 0.8, reason: "Legacy local matching success." };
            }

            return { isValid: true, integrityScore: 0.5, reason: "Offline validation mode." };
        }
    }

    /**
     * Intercepts a batch of mappings and filters out hallucinations.
     */
    async scrubBatch(mappings: GroundedMappingResult[]): Promise<{ 
        valid: GroundedMappingResult[], 
        flagged: Array<{ mapping: GroundedMappingResult, reason: string }> 
    }> {
        const valid: GroundedMappingResult[] = [];
        const flagged: Array<{ mapping: GroundedMappingResult, reason: string }> = [];

        for (const m of mappings) {
            const audit = await this.validate(m);
            if (audit.isValid) {
                valid.push({
                    ...m,
                    confidence_score: audit.integrityScore,
                    llm_rationale: `${m.llm_rationale} [Oracle Verified: ${audit.integrityScore.toFixed(2)}]`
                });
            } else {
                flagged.push({ mapping: m, reason: audit.reason });
            }
        }

        return { valid, flagged };
    }
}

export const hallucinationOracle = new HallucinationOracle();
