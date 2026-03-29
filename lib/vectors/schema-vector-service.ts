import { localVectorStore } from './memory-store';
import { OMOP_SCHEMA_METADATA } from './omop-schema-metadata';
import { VectorDocument, VectorSearchResult } from './types';

/**
 * SchemaVectorService
 * Productizes Phase 1 of the Expansion Plan: Schema Awareness.
 * This service allows agents to semantically search for OMOP tables and columns 
 * based on clinical intent (e.g., "Where are diagnoses stored?").
 */
export class SchemaVectorService {
  private static isInitialized = false;

  /**
   * Initialize the schema index lazily
   */
  static async initialize(): Promise<void> {
    if (this.isInitialized) return;

    const documents: VectorDocument[] = [];

    for (const tableMetadata of OMOP_SCHEMA_METADATA) {
      // 1. Index the table itself
      const tableContent = `The ${tableMetadata.table} table: ${tableMetadata.description}. ${tableMetadata.guidance}`;
      documents.push({
        id: `table:${tableMetadata.table}`,
        content: tableContent,
        metadata: {
          type: 'table',
          name: tableMetadata.table,
          description: tableMetadata.description,
          guidance: tableMetadata.guidance
        },
        vector: [], // placeholder, memory-store.ts generate vector if not provided
      });

      // 2. Index each column within the table
      for (const column of tableMetadata.columns) {
        const columnContent = `Column '${column.name}' in table '${tableMetadata.table}': ${column.description}. ${column.guidance}`;
        documents.push({
          id: `column:${tableMetadata.table}:${column.name}`,
          content: columnContent,
          metadata: {
            type: 'column',
            table: tableMetadata.table,
            name: column.name,
            description: column.description,
            guidance: column.guidance
          },
          vector: [],
        });
      }
    }

    await localVectorStore.upsert(documents);
    this.isInitialized = true;
    console.log(`[SchemaVectorService] Successfully indexed ${documents.length} schema clinical descriptors.`);
  }

  /**
   * Search for schema elements matching clinical intent
   */
  static async search(clinicalIntent: string, limit: number = 5): Promise<VectorSearchResult[]> {
    await this.initialize();
    return await localVectorStore.search({
      query: clinicalIntent,
      limit,
      minScore: 0.1, // more permissive for clinical terms
    });
  }

  /**
   * Formats search results as a prompt-ready schema snippet
   */
  static async getContextForPrompt(clinicalIntent: string): Promise<string> {
    const results = await this.search(clinicalIntent);
    if (results.length === 0) return "No relevant OMOP schema metadata found.";

    let snippet = "### RELEVANT OMOP SCHEMA CONTEXT\n";
    results.forEach(res => {
      const meta = res.metadata;
      if (meta.type === 'table') {
        snippet += `- TABLE [${meta.name}]: ${meta.description} (Guidance: ${meta.guidance})\n`;
      } else {
        snippet += `- COLUMN [${meta.table}.${meta.name}]: ${meta.description} (Guidance: ${meta.guidance})\n`;
      }
    });

    return snippet;
  }
}
