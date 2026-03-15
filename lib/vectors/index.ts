export * from './types';
export * from './embeddings';
export * from './memory-store';

import { IVectorStore } from './types';
import { localVectorStore } from './memory-store';

/**
 * Vector Store Factory
 * Logic to switch between Memory, Pinecone, or Milvus based on environment
 */
export function getVectorStore(): IVectorStore {
    const provider = process.env.VECTOR_STORE_PROVIDER || 'memory';

    switch (provider.toLowerCase()) {
        case 'memory':
            return localVectorStore;
        // Future: case 'pinecone': return new PineconeStore();
        default:
            return localVectorStore;
    }
}
