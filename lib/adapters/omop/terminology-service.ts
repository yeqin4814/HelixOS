import { db } from '../../db';
import { athenaAdapter, AthenaCredentials } from '../athena';
import { GroundedMappingResult } from '../omopConverter';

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
        // --- REINFORCEMENT LEARNING LOOP (Memory Layer) ---
        try {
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
                const conceptId = Number(hist.target_concept_id);
                const conceptName = (hist.target_concept_name as string) || `OMOP Concept ${conceptId}`;

                return {
                    source_value: sourceValue,
                    source_table: sourceContext,
                    source_column: 'historical_memory',
                    proposed_concept_id: conceptId,
                    proposed_concept_name: conceptName,
                    confidence_score: 1.0, 
                    domain_id: hist.themis_domain_routing as string,
                    llm_rationale: `Reinforced from historical User alignment: ${hist.llm_rationale}`,
                    from_reinforcement: true
                };
            }
        } catch (err) {
            console.warn("[TerminologyService] Memory lookup bypassed:", err);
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
                        const details = await athenaAdapter.getConceptDetails(athenaCreds, mapping.targetConceptId.toString());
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

        return {
            source_value: sourceValue,
            source_table: sourceContext,
            source_column: 'auto_discovered',
            proposed_concept_id: parseInt(topCandidate.id, 10),
            proposed_concept_name: topCandidate.name,
            confidence_score,
            domain_id: topMetadata?.domain || 'Observation',
            llm_rationale: mappingRationale
        };
    }
}
