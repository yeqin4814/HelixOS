import { logger, reasoningModel } from "@/packages/core/agents/src/voltagent-config";
import { generateText } from 'ai';

/**
 * PICO-to-SQL Engine
 * 
 * Transforms clinical PICO definitions into standardized OMOP Common Data Model 
 * (CDM) compliant SQL queries. This engine provides the bridge between 
 * the Protocol Engine and the Evidence Center's Analysis Sandbox.
 */

export interface PICOData {
    population?: string | null;
    intervention?: string | null;
    comparator?: string | null;
    outcome?: string | null;
    eligibilityCriteria?: string[];
}

export interface SQLResult {
    sql: string;
    dialect: 'OMOP' | 'ANSI' | 'BigQuery' | 'Snowflake';
    conceptIds: number[];
    explanation: string;
}

export async function translatePicoToSql(pico: PICOData, dialect: string = 'OMOP'): Promise<SQLResult> {
    logger.info(`[PICO-TO-SQL] Translating study design to ${dialect} SQL...`);
    
    const prompt = `
        You are an expert Clinical Data Analyst and OMOP CDM Specialist.
        Translate the following PICO study design into a high-quality SQL query using the OMOP Common Data Model structure.
        
        PICO Design:
        - Population: ${pico.population || 'Universal'}
        - Intervention: ${pico.intervention || 'None'}
        - Comparator: ${pico.comparator || 'Standard of Care'}
        - Outcome: ${pico.outcome || 'General mortality/admission'}
        - Eligibility: ${pico.eligibilityCriteria?.join(', ') || 'N/A'}
        
        Requirements:
        1. Use common OMOP tables: person, condition_occurrence, drug_exposure, measurement.
        2. Implement a clear cohort definition logic (Inclusion/Exclusion).
        3. Identify potential Concept IDs for key clinical terms.
        4. Return a JSON object:
        {
            "sql": "the formatted SQL query",
            "dialect": "OMOP",
            "conceptIds": [list of relevant concept ids],
            "explanation": "Brief breakdown of the query logic."
        }
        
        Return ONLY the JSON.
    `;

    try {
        const { text } = await generateText({
            model: reasoningModel,
            prompt,
        });

        const jsonText = text.trim().replace(/^```json\n|```$/g, '');
        const result = JSON.parse(jsonText);
        
        return {
            sql: result.sql,
            dialect: result.dialect || 'OMOP',
            conceptIds: result.conceptIds || [],
            explanation: result.explanation || "Query generated via PICO-to-SQL transformer."
        };
    } catch (error) {
        logger.error(`[PICO-TO-SQL] Translation failed: ${error}`);
        throw error;
    }
}

/**
 * Validates a generated SQL statement for common clinical data pitfalls 
 * (e.g., immortal time bias, missing washout periods).
 */
export async function validateSqlIntegrity(sql: string): Promise<{ isValid: boolean; issues: string[] }> {
    const prompt = `
        Review the following clinical SQL query for common biases in Real-World Evidence (RWE) analysis:
        
        SQL Query:
        ${sql}
        
        Specifically look for:
        1. Immortal time bias (look-ahead bias in cohort entry).
        2. Missing washout periods for medications.
        3. Incorrect JOIN logic between person and event tables.
        
        Return a JSON object:
        { "isValid": boolean, "issues": ["Issue 1", "Issue 2", ...] }
    `;

    try {
        const { text } = await generateText({
            model: reasoningModel,
            prompt,
        });

        const jsonText = text.trim().replace(/^```json\n|```$/g, '');
        return JSON.parse(jsonText);
    } catch (error) {
        return { isValid: false, issues: ["Failed to validate query integrity."] };
    }
}
