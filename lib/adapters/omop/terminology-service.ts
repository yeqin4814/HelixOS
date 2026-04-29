import { db } from '../../db';
import { athenaAdapter, AthenaCredentials } from '../athena';
import { GroundedMappingResult } from '@helix/core-domain';
import { hallucinationOracle } from './hallucination-oracle';

export class TerminologyService {
    /**
     * Grounder: Runs a source value through the semantic Athena RAG loop
     */
    async mapSourceValueToStandardConcept(
        sourceValue: string,
        sourceContext: string,
        athenaCreds: AthenaCredentials,
        domainId?: string
    ): Promise<GroundedMappingResult> {
        // --- UNIFIED BRAIN SEMANTIC REINFORCEMENT ---
        try {
            const { searchMemoryGraph } = require("@/packages/core/agents/src/tools/unified-brain");
            
            // Search for previously established mappings related to this source value
            const brainMatches = await searchMemoryGraph.execute({ 
                query: `OMOP Mapping for ${sourceValue}`, 
                topK: 1 
            });

            if (brainMatches && brainMatches.length > 0) {
                const match = brainMatches[0];
                if (match.score > 0.95 && match.metadata?.target_concept_id) {
                    return {
                        source_value: sourceValue,
                        source_table: sourceContext,
                        source_column: 'unified_brain_memory',
                        proposed_concept_id: Number(match.metadata.target_concept_id),
                        proposed_concept_name: match.metadata.target_concept_name || match.content,
                        confidence_score: match.score,
                        domain_id: match.metadata.domain_id || 'Observation',
                        llm_rationale: `Retrieved from Unified Brain (Semantic Memory). Rationale: ${match.content}`,
                        from_reinforcement: true
                    };
                }
            }

            // Fallback to Local SQL Memory (Legacy/Session Buffer)
            const historicalMappings = await db.query(
                `SELECT target_concept_id, target_concept_name, themis_domain_routing, llm_rationale 
                 FROM concept_rationale 
                 WHERE LOWER(source_code) = LOWER(?) AND hitl_status = 'APPROVED' 
                 ORDER BY approved_at DESC 
                 LIMIT 1`,
                [sourceValue]
            ).catch(() => []);

            if (historicalMappings && historicalMappings.length > 0) {
                const hist = historicalMappings[0] as any;
                return {
                    source_value: sourceValue,
                    source_table: sourceContext,
                    source_column: 'historical_memory',
                    proposed_concept_id: Number(hist.target_concept_id),
                    proposed_concept_name: hist.target_concept_name || `OMOP Concept ${hist.target_concept_id}`,
                    confidence_score: 1.0, 
                    domain_id: hist.themis_domain_routing as string,
                    llm_rationale: `Reinforced from local SQLite alignment: ${hist.llm_rationale}`,
                    from_reinforcement: true
                };
            }
        } catch (err) {
            console.warn("[TerminologyService] Unified Brain lookup bypassed:", err);
        }

        // 1. Search Athena
        const athenaResults = await athenaAdapter.search(athenaCreds, sourceValue, { domainId });

        let topCandidate: any = null;
        let topMetadata: any = null;
        let mappingRationale = "";

        for (const candidate of athenaResults.slice(0, 5)) {
            const isStandard = candidate.metadata?.standardConcept === 'S' || candidate.metadata?.standardConcept === 'Standard';

            if (isStandard) {
                topCandidate = candidate;
                topMetadata = candidate.metadata;
                mappingRationale = `Directly matched standard concept: ${candidate.name} (${candidate.id})`;
                break;
            } else {
                try {
                    const rels = await athenaAdapter.getRelationships(athenaCreds, candidate.id);
                    const mapping = rels.find((r: any) => r.relationshipId === 'Maps to');
                    
                    if (mapping) {
                        const details = await athenaAdapter.getConceptDetails(athenaCreds, ((mapping as any).targetConceptId || mapping.conceptId2).toString());
                        if (details && details.metadata) {
                            topCandidate = { id: details.id, name: details.name, metadata: details.metadata };
                            topMetadata = details.metadata;
                            mappingRationale = `Mapped non-standard "${candidate.name}" to standard concept "${details.name}" via OHDSI 'Maps to' lineage.`;
                            break;
                        }
                    }
                } catch (err) {}
            }
        }

        if (!topCandidate && athenaResults.length > 0) {
            topCandidate = athenaResults[0];
            mappingRationale = `No standard target found; using best lexical match: ${topCandidate.name}`;
        }

        // 2. UMLS Fallback
        if (!topCandidate) {
            const umlsApiKey = process.env.UMLS_API_KEY;
            if (umlsApiKey) {
                try {
                    const umlsRes = await fetch(`https://uts-ws.nlm.nih.gov/rest/search/current?string=${encodeURIComponent(sourceValue)}&apiKey=${umlsApiKey}`);
                    if (umlsRes.ok) {
                        const umlsData = await umlsRes.json();
                        if (umlsData.result?.results?.length > 0) {
                            const topHit = umlsData.result.results[0];
                            topCandidate = { id: topHit.ui, name: topHit.name };
                            mappingRationale = `Matched via UMLS: ${topHit.name}`;
                        }
                    }
                } catch (err) {}
            }
        }

        if (!topCandidate) {
            return {
                error: `No standard mapping found for "${sourceValue}"`,
                source_value: sourceValue
            };
        }

        const lexicalSimilarity = topCandidate.name.toLowerCase() === sourceValue.toLowerCase() ? 0.98 : 0.70;
        let confidence_score = mappingRationale.includes('standard concept') ? Math.min(0.99, lexicalSimilarity + 0.1) : lexicalSimilarity;
        
        if (isNaN(confidence_score) || !isFinite(confidence_score)) confidence_score = 0.5;

        const result: GroundedMappingResult = {
            source_value: sourceValue,
            source_table: sourceContext,
            source_column: 'auto_discovered',
            proposed_concept_id: parseInt(topCandidate.id, 10),
            proposed_concept_name: topCandidate.name,
            confidence_score,
            domain_id: topMetadata?.domain || 'Observation',
            llm_rationale: mappingRationale
        };

        // --- HALLUCINATION PROOF ORACLE INTEGRITY CHECK ---
        const audit = await hallucinationOracle.validate(result);
        if (!audit.isValid) {
            return {
                ...result,
                confidence_score: audit.integrityScore,
                llm_rationale: `${result.llm_rationale} | [ORACLE REJECTION: ${audit.reason}]`,
                error: audit.reason
            };
        }

        return {
            ...result,
            confidence_score: audit.integrityScore,
            llm_rationale: `${result.llm_rationale} | [ORACLE VERIFIED: ${audit.integrityScore.toFixed(2)}]`
        };
    }
}
