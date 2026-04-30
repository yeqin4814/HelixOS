'use server';

import { SchemaVectorService } from "@/lib/vectors/schema-vector-service";
import { generateObject } from "ai";
import { defaultModel } from "@/packages/core/agents/src/voltagent-config";
import { z } from "zod";

import { MappingSuggestion } from "@helix/core-domain";

/**
 * The Prophetic Mapping Service
 * Analyzes source columns and suggests OMOP targets with reasoning using structured output.
 */
export async function generatePropheticMapping(
  source_columns: string[],
  sample_data?: string // JSON snippet of rows for better context
): Promise<MappingSuggestion[]> {
  const suggestions: MappingSuggestion[] = [];

  for (const col of source_columns) {
    // 2. Generate Structured Suggestion via LLM
    try {
      // 1. RAG Retrieve relevant OMOP schema metadata
      const context = await SchemaVectorService.getContextForPrompt(col);

      const { object } = await generateObject({
        model: defaultModel,
        schema: z.object({
          target_table: z.string().describe("The OMOP v5.4 destination table"),
          target_column: z.string().describe("The best matching target column"),
          confidence: z.number().min(0).max(1).describe("Confidence score between 0 and 1"),
          reasoning: z.string().describe("Brief clinical reasoning for why this mapping is correct based on the schema context")
        }),
        system: `You are the OMOP Oracle. Your task is to intelligently map source clinical data columns to the OMOP v5.4 standard.
                 Use the provided SCHEMA CONTEXT and any genomic extension metadata.
                 Ensure mappings align with clinical standards (SNOMED, LOINC, Genomic CDM).`,
        prompt: `Source Column: "${col}"
                 Sample Data Info: ${sample_data || 'No samples provided'}
                 
                 ${context}
                 
                 Identify the most appropriate OMOP-compliant destination. 
                 If the source column is irrelevant, suggest table: "IGNORE" and column: "IGNORE".`
      });

      suggestions.push({
        source_column: col,
        target_table: object.target_table,
        target_column: object.target_column,
        confidence: object.confidence,
        reasoning: object.reasoning
      });
    } catch (err: any) {
      console.error(`[Prophetic Mapping] Failed for column ${col}:`, err.message);
      
      // Fallback: Use the best search result from RAG directly
      try {
          const searchResults = await SchemaVectorService.search(col, 1);
          if (searchResults.length > 0 && searchResults[0].metadata.type === 'column') {
            suggestions.push({
              source_column: col,
              target_table: searchResults[0].metadata.table,
              target_column: searchResults[0].metadata.name,
              confidence: Math.round(searchResults[0].score * 100) / 100,
              reasoning: `Direct semantic match to standard column: ${searchResults[0].metadata.description}`
            });
          }
      } catch (fallbackErr: any) {
          console.error(`[Prophetic Mapping] RAG Fallback also failed for ${col}:`, fallbackErr.message);
          // Last resort: push a placeholder suggestion
          suggestions.push({
            source_column: col,
            target_table: "UNMAPPED",
            target_column: "UNMAPPED",
            confidence: 0,
            reasoning: "Automated mapping failed due to service connectivity issues."
          });
      }
    }
  }

  return suggestions;
}
