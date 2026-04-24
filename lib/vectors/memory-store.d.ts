import { IVectorStore, VectorDocument, VectorSearchParams, VectorSearchResult } from './types';
/**
 * High-Performance Memory Vector Store
 * Used for local development and small-scale concept caching in the Enterprise Agentic Layer.
 */
export declare class MemoryVectorStore implements IVectorStore {
    private storage;
    upsert(documents: VectorDocument[]): Promise<void>;
    search(params: VectorSearchParams): Promise<VectorSearchResult[]>;
    delete(ids: string[]): Promise<void>;
    clear(namespace?: string): Promise<void>;
}
export declare const localVectorStore: MemoryVectorStore;
//# sourceMappingURL=memory-store.d.ts.map