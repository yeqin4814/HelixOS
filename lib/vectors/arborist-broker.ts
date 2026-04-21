/**
 * Arborist Semantic Broker
 * The high-level service for RAG-driven clinical concept grounding in Helix OS.
 */

import { athenaAdapter, AthenaCredentials } from '../adapters/athena';
import { getVectorStore, VectorDocument } from './index';
import { EmbeddingBroker } from './embeddings';
import { logger } from "@/packages/core/agents/src/voltagent-config";

export class ArboristBroker {
    private vectorStore = getVectorStore();

    /**
     * Seeds the vector database with a set of common concepts from Athena.
     * This "Arborist Grounding" improves performance by reducing remote API calls
     * and enabling context-aware semantic search.
     */
    async indexConcepts(creds: AthenaCredentials, query: string, domainId?: string): Promise<number> {
        logger.info(`[Arborist] Indexing concepts to Unified Brain for query: "${query}" in domain: ${domainId || 'Any'}`);
        
        const concepts = await athenaAdapter.search(creds, query, { domainId });
        if (concepts.length === 0) return 0;

        try {
            const { upsertMemoryNode } = require("@/packages/core/agents/src/tools/unified-brain");
            
            for (const concept of concepts) {
                await upsertMemoryNode.execute({
                    content: `OMOP Concept: ${concept.name} (Athena ID: ${concept.id})`,
                    type: 'ATHENA_CONCEPT',
                    metadata: {
                        ...concept.metadata,
                        athena_id: concept.id,
                        standard_concept: concept.metadata?.standardConcept,
                        source: 'OHDSI Athena'
                    }
                }, {});
            }
            logger.info(`[Arborist] Successfully indexed ${concepts.length} concepts to Unified Brain.`);
            return concepts.length;
        } catch (error) {
            logger.error(`[Arborist] Unified Brain indexing failed: ${error}`);
            return 0;
        }
    }

    /**
     * Performs RAG-based grounding for a given clinical term.
     * Searches the vector store for semantically similar concepts.
     */
    async groundTerm(term: string, minScore: number = 0.8): Promise<any[]> {
        logger.debug(`[Arborist] Grounding term via Unified Brain: "${term}"`);
        
        try {
            const { searchMemoryGraph } = require("@/packages/core/agents/src/tools/unified-brain");
            const results = await searchMemoryGraph.execute({
                query: term,
                topK: 5
            }, {});

            if (!results || !Array.isArray(results)) return [];

            return results
                .filter((r: any) => r.score >= minScore)
                .map((r: any) => ({
                    concept_id: r.metadata?.athena_id,
                    concept_name: r.content.replace(/^OMOP Concept: /, '').split(' (Athena ID:')[0],
                    vocabulary: r.metadata?.vocabulary,
                    domain: r.metadata?.domain,
                    score: r.score,
                    rationale: `Semantic discovery via Unified Brain (match score: ${r.score.toFixed(4)}). Node Type: ${r.type}`
                }));
        } catch (error) {
            logger.error(`[Arborist] Unified Brain grounding fail: ${error}`);
            return [];
        }
    }

    /**
     * Composite Mapping Strategy:
     * 1. Check local vector memory (semantic search)
     * 2. Fallback to live Athena lookup if needed (and then index the results)
     */
    async resolveConcept(term: string, creds: AthenaCredentials): Promise<any[]> {
        // Step 1: Search local vector memory
        const localMatches = await this.groundTerm(term, 0.9); // High threshold for local memory
        if (localMatches.length > 0) return localMatches;

        // Step 2: Live Lookup
        logger.info(`[Arborist] Cache miss for "${term}". Performing live lookup...`);
        const liveResults = await athenaAdapter.search(creds, term);
        
        if (liveResults.length > 0) {
            // Index the live results asynchronously for next time
            this.indexConcepts(creds, term).catch(e => logger.error(`[Arborist] Background indexing failed: ${e.message}`));
            
            return liveResults.map(c => ({
                concept_id: c.id,
                concept_name: c.name,
                vocabulary: c.metadata?.vocabulary,
                domain: c.metadata?.domain,
                score: 1.0, // Live lookup treated as ground truth if exact match or high rank
                rationale: `Direct lookup from Athena instance for term "${term}".`
            }));
        }

        return [];
    }
}

export const arboristBroker = new ArboristBroker();
