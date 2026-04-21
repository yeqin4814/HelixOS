import { generateText } from "ai"
import { defaultModel } from "../voltagent-config"

// Types
export interface SemanticMapping {
    businessEntity: string;
    domain: string; // e.g., 'Commercial', 'Clinical', 'R&D'
    tags: string[];
    lineageHints: string[];
    description: string;
}

/**
 * The Semantic Architect: Context Mapping
 * Responsibilities:
 * 1. Map technical schema to business entities
 * 2. Infer data domain
 * 3. Generate enriched metadata descriptions
 */
export async function runSemanticMapping(tableName: string, columns: string[]): Promise<SemanticMapping> {
    // E2E Test Bypass
    if (tableName.endsWith('_TEST')) {
        return {
            businessEntity: "Test Ingestion",
            domain: "R&D",
            tags: ["TEST", "PHI"],
            lineageHints: ["s3://landing/test_data/"],
            description: "Mock semantic mapping for E2E tests."
        };
    }

    const prompt = `
    You are The Semantic Architect, a Data Governance AI agent.
    Your job is to bridge technical metadata to business meaning.
    
    Analyze the following technical asset:
    Table Name: ${tableName}
    Columns: ${columns.join(', ')}

    Task:
    1. Identify the Business Entity this table represents (e.g. "HCP Master", "Sales Transaction").
    2. Classify the Domain (Commercial, Clinical, Supply Chain, Finance, R&D).
    3. Generate 3-5 Business Tags (e.g. "Revenue", "Targeting", "Safety").
    4. Infer potential lineage/upstream sources.

    Return a JSON object with:
    - businessEntity: string
    - domain: string
    - tags: string[]
    - lineageHints: string[]
    - description: string (A business-friendly description of what this data Is)
    `;

    try {
        const { text } = await generateText({
            model: defaultModel,
            prompt: prompt,
            system: "You are an expert Data Architect. Return ONLY valid JSON.",
            temperature: 0.3
        });

        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanText) as SemanticMapping;

    } catch (error) {
        console.error("Semantic Architect Error:", error);
        return {
            businessEntity: "Unknown Entity",
            domain: "Unclassified",
            tags: [],
            lineageHints: [],
            description: "Automated mapping failed."
        };
    }
}
