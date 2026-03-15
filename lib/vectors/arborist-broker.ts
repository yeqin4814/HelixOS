/**
 * Arborist Semantic Broker
 * The high-level service for RAG-driven clinical concept grounding in Helix OS.
 */

import { athenaAdapter, AthenaCredentials } from '../adapters/athena';
import { getVectorStore, VectorDocument } from './index';
import { EmbeddingBroker } from './embeddings';
import { logger } from '../agents/voltagent-config';

export class ArboristBroker {
    private vectorStore = getVectorStore();

    /**
     * Seeds the vector database with a set of common concepts from Athena.
     * This "Arborist Grounding" improves performance by reducing remote API calls
     * and enabling context-aware semantic search.
     */
    async indexConcepts(creds: AthenaCredentials, query: string, domainId?: string): Promise<number> {
        logger.info(`[Arborist] Indexing concepts for query: "${query}" in domain: ${domainId || 'Any'}`);
        
        const concepts = await athenaAdapter.search(creds, query, { domainId });
        if (concepts.length === 0) return 0;

        const docs: VectorDocument[] = [];
        
        // Generate embeddings for the concept names as the primary search key
        const names = concepts.map(c => c.name);
        const embeddings = await EmbeddingBroker.generateBatch(names);

        for (let i = 0; i < concepts.length; i++) {
            const concept = concepts[i];
            docs.push({
                id: `athena-${concept.id}`,
                vector: embeddings[i],
                content: concept.name,
                metadata: {
                    ...concept.metadata,
                    athena_id: concept.id,
                    source: 'OHDSI Athena'
                }
            });
        }

        await this.vectorStore.upsert(docs);
        logger.info(`[Arborist] Successfully indexed ${docs.length} concepts.`);
        return docs.length;
    }

    /**
     * Performs RAG-based grounding for a given clinical term.
     * Searches the vector store for semantically similar concepts.
     */
    async groundTerm(term: string, minScore: number = 0.8): Promise<any[]> {
        logger.debug(`[Arborist] Grounding term: "${term}"`);
        
        const results = await this.vectorStore.search({
            query: term,
            limit: 5,
            minScore
        });

        return results.map(r => ({
            concept_id: r.metadata.athena_id,
            concept_name: r.content,
            vocabulary: r.metadata.vocabulary,
            domain: r.metadata.domain,
            score: r.score,
            rationale: `Semantic similarity match (score: ${r.score.toFixed(4)}) found in local vector memory.`
        }));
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
