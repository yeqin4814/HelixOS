/**
 * Helix OS Vector Database Abstraction
 */
export interface VectorDocument {
    id: string;
    vector: number[];
    metadata: Record<string, any>;
    content?: string;
}
export interface VectorSearchParams {
    vector?: number[];
    query?: string;
    limit?: number;
    filters?: Record<string, any>;
    minScore?: number;
}
export interface VectorSearchResult {
    id: string;
    score: number;
    metadata: Record<string, any>;
    content?: string;
}
export interface IVectorStore {
    upsert(documents: VectorDocument[]): Promise<void>;
    search(params: VectorSearchParams): Promise<VectorSearchResult[]>;
    delete(ids: string[]): Promise<void>;
    /**
     * Optional: Clear entire namespace/collection
     */
    clear(namespace?: string): Promise<void>;
}
//# sourceMappingURL=types.d.ts.map