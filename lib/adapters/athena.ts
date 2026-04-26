/**
 * OHDSI Athena Data Adapter
 *
 * Provides connection management and concept browsing for the OHDSI Athena instance.
 * Part of the Helix OS Enterprise Agentic Semantic Layer (EASL).
 */

import axios from 'axios';
import http from 'http';
import https from 'https';
import { IDataConnector, ConnectorTestResult, CatalogItem } from './base';

// Configure a high-performance, keep-alive connection pool
// This ensures that high-volume API requests don't exhaust ephemeral TCP ports
const httpAgent = new http.Agent({ keepAlive: true, maxSockets: 50 });
const httpsAgent = new https.Agent({ keepAlive: true, maxSockets: 50 });

const client = axios.create({
    httpAgent,
    httpsAgent,
    timeout: 10000,
    headers: {
        'Accept': 'application/json',
        'Accept-Encoding': 'gzip, deflate, br'
    }
});

/**
 * Enhanced Axios interceptor for resilient service-to-service communication.
 * Implements exponential backoff and retry for transient network/server errors.
 */
client.interceptors.response.use(undefined, async (error) => {
    const { config, response } = error;

    // Only retry on certain status codes or connection issues
    const retryableErrors = [408, 429, 500, 502, 503, 504];
    const isRetryable = !response || retryableErrors.includes(response.status);

    if (!config || !isRetryable || config.__retryCount >= 2) {
        return Promise.reject(error);
    }

    config.__retryCount = (config.__retryCount || 0) + 1;
    const backoffDelay = Math.pow(2, config.__retryCount) * 1000;

    console.warn(`[AthenaAdapter] Retrying request (${config.__retryCount}/2) in ${backoffDelay}ms...`);
    await new Promise(resolve => setTimeout(resolve, backoffDelay));

    return client(config);
});

// A very lightweight memory cache to reduce repetitive calls 
// under heavy UI load (e.g. repeated searches or listing vocabularies)
class MemoryCache {
    private store = new Map<string, { value: unknown; expiry: number }>();

    get<T>(key: string): T | undefined {
        const item = this.store.get(key);
        if (item && Date.now() < item.expiry) {
            return item.value as T;
        }
        this.store.delete(key);
        return undefined;
    }

    set<T>(key: string, value: T, ttlSeconds: number = 60) {
        this.store.set(key, { value, expiry: Date.now() + (ttlSeconds * 1000) });
    }
}

const reqCache = new MemoryCache();

// In-flight request registry to prevent duplicate parallel requests
const inflightRequests = new Map<string, Promise<unknown>>();

// =============================================================================
// Value Objects & Domain Types
// =============================================================================

export interface AthenaCredentials {
    baseUrl: string; // e.g., https://athena.clinivisa.com
    apiKey?: string; // For future secure access
}

export interface AthenaConcept {
    id: number;
    name: string;
    code: string;
    vocabulary: string;
    domain: string;
    conceptClass: string;
    standardConcept: string;
    invalidReason?: string;
}

export interface AthenaSearchResponse {
    content: AthenaConcept[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
}

export interface AthenaRelationship {
    id: string;
    relationshipId: string;
    relationshipName: string;
    conceptId1: number;
    conceptId2: number;
    invalidReason?: string;
    relationshipConceptId?: number;
}

// =============================================================================
// Mappers (SRP)
// =============================================================================

class ConceptMapper {
    /**
     * Maps Athena raw concept to Helix CatalogItem
     */
    static toCatalogItem(concept: AthenaConcept): CatalogItem {
        const id = (concept.id || (concept as any).conceptId)?.toString();
        if (!id) throw new Error("Concept ID is missing");

        return {
            id,
            name: concept.name || (concept as any).conceptName,
            type: 'asset',
            metadata: {
                code: concept.code || (concept as any).conceptCode,
                vocabulary: concept.vocabulary || (concept as any).vocabularyId,
                domain: concept.domain || (concept as any).domainId,
                conceptClass: (concept as any).conceptClass || (concept as any).conceptClassId,
                standardConcept: concept.standardConcept,
                invalidReason: (concept as any).invalidReason || 'Valid'
            }
        };
    }
}

// =============================================================================
// Adapter Implementation (SOLID)
// =============================================================================

export class AthenaAdapter implements IDataConnector<AthenaCredentials> {
    private readonly DEFAULT_TIMEOUT = 5000;
    private readonly SEARCH_TIMEOUT = 10000;

    /**
     * Test connection to the self-hosted Athena instance
     */
    async testConnection(creds: AthenaCredentials): Promise<ConnectorTestResult> {
        try {
            const url = this.buildUrl(creds.baseUrl, '/api/v1/build-number');
            const response = await client.get(url, {
                timeout: this.DEFAULT_TIMEOUT,
                headers: { 'Accept': 'application/json' }
            });

            if (response.status === 200) {
                return {
                    success: true,
                    message: 'Connected successfully to OHDSI Athena',
                    version: response.data.projectVersion || 'Unknown',
                    details: response.data
                };
            }

            return {
                success: false,
                message: `Athena returned unexpected status ${response.status}`
            };
        } catch (error: unknown) {
            return {
                success: false,
                message: `Failed to connect to Athena: ${this.getErrorMessage(error)}`
            };
        }
    }

    /**
     * Search for concepts in the Athena vocabulary with optional filtering.
     */
    async search(
        creds: AthenaCredentials, 
        query: string, 
        filters: { standardConcept?: string; domainId?: string } = {}
    ): Promise<CatalogItem[]> {
        const cacheKey = `search:${creds.baseUrl}:${query}:${JSON.stringify(filters)}`;

        // 1. Check Memory Cache
        const cached = reqCache.get<CatalogItem[]>(cacheKey);
        if (cached) return cached;

        // 2. Check In-flight (Deduplication)
        const inflight = inflightRequests.get(cacheKey);
        if (inflight) {
            return inflight as Promise<CatalogItem[]>;
        }

        const requestPromise = (async () => {
            try {
                const url = this.buildUrl(creds.baseUrl, '/api/v1/concepts');

                // Athena API supports filtering by domain, standardConcept, vocabulary, etc.
                const params: Record<string, string | number | boolean> = {
                    query,
                    pageSize: 100,
                    invalidReason: 'Valid'
                };

                if (filters.standardConcept) {
                    // Athena uses 'Standard', 'Classification', 'Non-standard'
                    params.standardConcept = filters.standardConcept;
                }

                if (filters.domainId) {
                    params.domain = filters.domainId;
                }

                const response = await client.get<AthenaSearchResponse>(url, {
                    params,
                    timeout: this.SEARCH_TIMEOUT
                });

                if (!response.data?.content || !Array.isArray(response.data.content)) {
                    return [];
                }

                // Map and Apply Client-Side Ranking (Heuristics for "Super Accuracy")
                const rawResults = response.data.content.map(ConceptMapper.toCatalogItem);

                // If domain filter was applied but no results were found, 
                // we might want a fallback to an unfiltered search, but for strictness 
                // in 'mature' systems, we return what was requested.
                const results = this.rankResults(rawResults, query);

                reqCache.set(cacheKey, results, 60);
                return results;
            } catch (error) {
                console.error('[AthenaAdapter] Search failed:', this.getErrorMessage(error));
                return [];
            } finally {
                inflightRequests.delete(cacheKey);
            }
        })();

        inflightRequests.set(cacheKey, requestPromise);
        return requestPromise;
    }

    /**
     * Post-processing ranker to ensure the most relevant clinical items float to the top.
     * Athena's base search can be noisy; this boosts exact matches and primary vocabularies.
     */
    private rankResults(items: CatalogItem[], query: string): CatalogItem[] {
        const lowerQuery = query.toLowerCase().trim();

        return items.sort((a, b) => {
            const nameA = a.name.toLowerCase();
            const nameB = b.name.toLowerCase();
            const codeA = (a.metadata?.code || '').toLowerCase();
            const codeB = (b.metadata?.code || '').toLowerCase();

            // 1. Exact Code Match Boost (Crucial for clinical codes like ICD-10/CPT)
            const exactCodeA = codeA === lowerQuery ? 1 : 0;
            const exactCodeB = codeB === lowerQuery ? 1 : 0;
            if (exactCodeA !== exactCodeB) return exactCodeB - exactCodeA;

            // 2. Exact Name Match Boost
            const exactA = nameA === lowerQuery ? 1 : 0;
            const exactB = nameB === lowerQuery ? 1 : 0;
            if (exactA !== exactB) return exactB - exactA;

            // 3. Starts With Boost
            const startsA = nameA.startsWith(lowerQuery) ? 1 : 0;
            const startsB = nameB.startsWith(lowerQuery) ? 1 : 0;
            if (startsA !== startsB) return startsB - startsA;

            // 4. Priority Vocabulary Boost (Clinical standards and major terminologies)
            const priorityVocabs = ['RxNorm', 'SNOMED', 'LOINC', 'CPT4', 'ICD10CM'];
            const vocabA = priorityVocabs.indexOf(a.metadata?.vocabulary || '');
            const vocabB = priorityVocabs.indexOf(b.metadata?.vocabulary || '');

            if (vocabA !== -1 && vocabB === -1) return -1;
            if (vocabB !== -1 && vocabA === -1) return 1;
            if (vocabA !== -1 && vocabB !== -1) return vocabA - vocabB;

            // 5. Shorter Name Boost
            return nameA.length - nameB.length;
        });
    }

    /**
     * Get full details for a specific concept
     */
    async getConceptDetails(creds: AthenaCredentials, id: string): Promise<CatalogItem | null> {
        const cacheKey = `details:${creds.baseUrl}:${id}`;

        // 1. Memory Cache
        const cached = reqCache.get<CatalogItem>(cacheKey);
        if (cached) return cached;

        // 2. In-flight Deduplication
        const inflight = inflightRequests.get(cacheKey);
        if (inflight) {
            return inflight as Promise<CatalogItem | null>;
        }

        const requestPromise = (async () => {
            try {
                const url = this.buildUrl(creds.baseUrl, `/api/v1/concepts/${id}`);
                const response = await client.get<AthenaConcept>(url, {
                    timeout: this.DEFAULT_TIMEOUT
                });

                if (response.data) {
                    const mapped = ConceptMapper.toCatalogItem(response.data);
                    reqCache.set(cacheKey, mapped, 300); // cache details for 5 mins
                    return mapped;
                }
                return null;
            } catch (error) {
                console.error(`[AthenaAdapter] Failed to fetch details for concept ${id}:`, this.getErrorMessage(error));
                return null;
            } finally {
                inflightRequests.delete(cacheKey);
            }
        })();

        inflightRequests.set(cacheKey, requestPromise);
        return requestPromise;
    }

    /**
     * Batch lookup for multiple concept IDs.
     * Uses parallel execution with individual error isolation.
     */
    async getConceptsBatch(creds: AthenaCredentials, ids: string[]): Promise<CatalogItem[]> {
        const uniqueIds = Array.from(new Set(ids));
        const tasks = uniqueIds.map(id => this.getConceptDetails(creds, id));

        const results = await Promise.all(tasks);
        return results.filter((c): c is CatalogItem => c !== null);
    }

    /**
     * Fetch relationships for a concept
     */
    async getRelationships(creds: AthenaCredentials, id: string): Promise<AthenaRelationship[]> {
        const cacheKey = `rels:${creds.baseUrl}:${id}`;
        const cached = reqCache.get<AthenaRelationship[]>(cacheKey);
        if (cached) return cached;

        try {
            const url = this.buildUrl(creds.baseUrl, `/api/v1/concepts/${id}/relationships`);
            const response = await client.get(url, { 
                params: { std: false },
                timeout: this.DEFAULT_TIMEOUT 
            });
            
            // Athena API returns a nested structure: { items: [ { relationships: [...] } ] }
            const rawItems = response.data?.items || [];
            const results: AthenaRelationship[] = [];
            
            rawItems.forEach((group: { relationships: AthenaRelationship[] }) => {
                if (group.relationships && Array.isArray(group.relationships)) {
                    results.push(...group.relationships);
                }
            });

            reqCache.set(cacheKey, results, 300);
            return results;
        } catch (error) {
            console.error(`[AthenaAdapter] Failed to fetch relationships for ${id}:`, this.getErrorMessage(error));
            return [];
        }
    }

    /**
     * List vocabularies currently loaded in the instance
     */
    async listVocabularies(creds: AthenaCredentials): Promise<string[]> {
        const cacheKey = `vocabs:${creds.baseUrl}`;
        const cached = reqCache.get<string[]>(cacheKey);
        if (cached) return cached;

        try {
            const url = this.buildUrl(creds.baseUrl, '/api/v1/vocabularies');
            const response = await client.get<{ id: string }[]>(url, { timeout: this.DEFAULT_TIMEOUT });
            if (Array.isArray(response.data)) {
                const results = response.data.map((v) => v.id);
                reqCache.set(cacheKey, results, 300); // cache vocabs for 5 minutes
                return results;
            }
            return [];
        } catch (error) {
            console.error('[AthenaAdapter] Failed to list vocabularies:', this.getErrorMessage(error));
            return [];
        }
    }

    // =============================================================================
    // Private Helpers
    // =============================================================================

    private buildUrl(baseUrl: string, path: string): string {
        const base = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
        const normalizedPath = path.startsWith('/') ? path : `/${path}`;
        return `${base}${normalizedPath}`;
    }

    private getErrorMessage(error: unknown): string {
        if (axios.isAxiosError(error)) {
            return error.response?.data?.message || error.message;
        }
        return error instanceof Error ? error.message : String(error);
    }
}

export const athenaAdapter = new AthenaAdapter();
