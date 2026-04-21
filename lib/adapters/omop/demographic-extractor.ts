import { generateObject } from 'ai';
import { z } from 'zod';
import { fastModel, logger } from "@/packages/core/agents/src/voltagent-config";

/**
 * Autonomous Demographic Extraction Results
 */
export const DemographicRecordSchema = z.object({
    gender_concept_id: z.number().describe("OMOP Concept ID for Gender (8507=Male, 8532=Female)"),
    year_of_birth: z.number().optional().describe("Parsed year of birth"),
    race_concept_id: z.number().default(0),
    ethnicity_concept_id: z.number().default(0),
    confidence: z.number(),
    rationale: z.string(),
});

export type DemographicRecord = z.infer<typeof DemographicRecordSchema>;

/**
 * Enterprise Demographic Extractor
 * Uses LLM-driven parsing to extract structured traits from unstructured clinical text.
 */
export class DemographicExtractor {
    
    /**
     * Extracts gender and birth year from a text snippet.
     */
    async extractFromText(text: string): Promise<DemographicRecord> {
        logger.debug(`[Demographics] Extracting from snippet: "${text.substring(0, 40)}..."`);

        try {
            const { object } = await generateObject({
                model: fastModel as any,
                schema: DemographicRecordSchema,
                prompt: `
                    Extract clinical demographics from this record snippet:
                    TEXT: "${text}"
                    
                    RULES:
                    - M/Male -> 8507
                    - F/Female -> 8532
                    - Identify birth year if possible (e.g., "b. 1965" or "Year of Birth: 1982").
                    - If age is provided, calculate year relative to 2024.
                    - If unknown, default gender_concept_id to 0 and year_of_birth to null.
                `.trim(),
            });

            return object as DemographicRecord;
        } catch (error: any) {
            logger.error(`[Demographics] Extraction failed: ${error.message}`);
            return {
                gender_concept_id: 0,
                year_of_birth: undefined,
                race_concept_id: 0,
                ethnicity_concept_id: 0,
                confidence: 0,
                rationale: "Extraction error fallback"
            };
        }
    }

    /**
     * Normalizes a raw string value to an OMOP Gender Concept ID.
     */
    static normalizeGender(val: string): number {
        const v = val.toLowerCase().trim();
        if (v === 'm' || v === 'male') return 8507;
        if (v === 'f' || v === 'female') return 8532;
        return 0;
    }
}

export const demographicExtractor = new DemographicExtractor();
