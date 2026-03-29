'use server';

import { SchemaVectorService } from "@/lib/vectors/schema-vector-service";
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";

export interface MappingSuggestion {
  source_column: string;
  target_table: string;
  target_column: string;
  confidence: number;
  reasoning: string;
}

/**
 * The Prophetic Mapping Service
 * Analyzes source columns and suggests OMOP targets with reasoning.
 */
export async function generatePropheticMapping(
  source_columns: string[],
  sample_data?: string // JSON snippet of rows for better context
): Promise<MappingSuggestion[]> {
  const suggestions: MappingSuggestion[] = [];

  for (const col of source_columns) {
    // 1. RAG Retrieve relevant OMOP schema metadata
    const context = await SchemaVectorService.getContextForPrompt(col);

    // 2. LLM Reason over the mapping
    const { text } = await generateText({
      model: openai('gpt-4o'),
      system: `You are the OMOP Oracle. Your task is to map source clinical data columns to the OMOP v5.4 standard.
               Use the provided SCHEMA CONTEXT to make accurate mappings.
               Return a JSON-like reasoning for each column.`,
      prompt: `Source Column: ${col}
               Sample Data Summary: ${sample_data || 'No samples provided'}
               
               ${context}
               
               Suggest the best OMOP TABLE and COLUMN for this. If no match is plausible, suggest ignoring it.
               Format: [TABLE] -> [COLUMN] (Confidence 0-1) | Reasoning: [Why]`
    });

    // 3. Parse LLM response (simplified for now, ideally use structured output)
    // Extracting basic info via regex/simple parsing for demonstration
    const match = text.match(/\[(.*?)\]\s*->\s*\[(.*?)\]\s*\(Confidence\s*(.*?)\)\s*\|\s*Reasoning:\s*(.*)/);
    
    if (match) {
      suggestions.push({
        source_column: col,
        target_table: match[1],
        target_column: match[2],
        confidence: parseFloat(match[3]),
        reasoning: match[4]
      });
    } else {
      // Fallback: Use the best search result from RAG directly
      const searchResults = await SchemaVectorService.search(col, 1);
      if (searchResults.length > 0 && searchResults[0].metadata.type === 'column') {
        suggestions.push({
          source_column: col,
          target_table: searchResults[0].metadata.table,
          target_column: searchResults[0].metadata.name,
          confidence: Math.round(searchResults[0].score * 100) / 100,
          reasoning: `Semantically similar to ${searchResults[0].metadata.description}`
        });
      }
    }
  }

  return suggestions;
}
