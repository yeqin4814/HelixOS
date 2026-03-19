import { db } from '../db';
import { logger } from '../agents/voltagent-config';
import { arboristBroker } from '../vectors/arborist-broker';
import { PipelineBroker } from '../etl/pipeline-broker';
import { athenaAdapter, AthenaCredentials } from './athena';
import { TerminologyService } from './omop/terminology-service';
import { SchemaBroker, StagingStats } from './omop/schema-broker';

export { type StagingStats };

export interface GroundedMappingResult {
    source_value: string;
    source_table?: string;
    source_column?: string;
    proposed_concept_id?: number;
    proposed_concept_name?: string;
    confidence_score?: number;
    domain_id?: string;
    llm_rationale?: string;
    from_reinforcement?: boolean;
    model_version?: string;
    prompt_id?: string;
    audit_link?: string;
    error?: string;
}

export class OmopConverterAdapter {
    private terminology: TerminologyService;
    private schema: SchemaBroker;

    constructor() {
        this.terminology = new TerminologyService();
        this.schema = new SchemaBroker();
    }

    /**
     * Cartographer: Extracts metadata and samples from the staging schema.
     */
    async getStagingSchemaDetails(tableName: string): Promise<StagingStats> {
        return this.schema.getStagingSchemaDetails(tableName);
    }

    async uploadStagingData(tableName: string, columns: string[], rows: any[][], isFirstChunk: boolean = true): Promise<void> {
        // Sanitize table name and columns to prevent injection
        const safeTableName = tableName.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
        const safeColumns = columns.map(c => c.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase());

        if (!safeTableName || safeColumns.length === 0) {
            throw new Error("Invalid table name or columns");
        }

        if (isFirstChunk) {
            // Drop table if exists
            await db.execute(`DROP TABLE IF EXISTS ${safeTableName}`);

            // Create table with all text columns for simplicity in staging
            const createCols = safeColumns.map(c => `"${c}" TEXT`).join(', ');
            // SQLite uses INTEGER PRIMARY KEY AUTOINCREMENT
            await db.execute(`CREATE TABLE ${safeTableName} (internal_id INTEGER PRIMARY KEY AUTOINCREMENT, ${createCols})`);
        }

        // Insert rows in high-performance batches using multi-row INSERTs
        if (rows.length > 0) {
            // SQLite has a max variable limit of 32,766. We dynamically calculate safe batch sizes.
            const maxVars = 30000;
            const batchSize = Math.max(1, Math.min(5000, Math.floor(maxVars / Math.max(1, safeColumns.length))));

            for (let i = 0; i < rows.length; i += batchSize) {
                const chunk = rows.slice(i, i + batchSize)
                    .filter(row => row.length === safeColumns.length);

                if (chunk.length === 0) continue;

                const rowPlaceholders = `(${safeColumns.map(() => '?').join(', ')})`;
                const allPlaceholders = chunk.map(() => rowPlaceholders).join(', ');
                const insertQuery = `INSERT INTO ${safeTableName} (${safeColumns.map(c => `"${c}"`).join(', ')}) VALUES ${allPlaceholders}`;

                // Flatten all rows into a single 1D array of values for the prepared statement
                const args = chunk.flat();

                await db.execute(insertQuery, args);
            }
        }
    }

    /**
     * Grounder: Runs a source value through the semantic Athena RAG loop
     */
    async mapSourceValueToStandardConcept(
        sourceValue: string,
        sourceContext: string,
        athenaCreds: AthenaCredentials,
        domainId?: string
    ): Promise<GroundedMappingResult> {
        return this.terminology.mapSourceValueToStandardConcept(sourceValue, sourceContext, athenaCreds, domainId);
    }

    /**
     * Arborist/HitL: Save the approved mapping and push memory back into the Lineage table.
     */
    async approveAndCommitMapping(mapping: GroundedMappingResult, user: string): Promise<void> {
        await this.bulkApproveAndCommit([mapping], user);
    }

    /**
     * Atomically commits multiple mappings to the memory layer (concept_rationale).
     */
    async bulkApproveAndCommit(mappings: GroundedMappingResult[], user: string): Promise<void> {
        try {
            await db.execute(`CREATE TABLE IF NOT EXISTS concept_rationale (
                rationale_id INTEGER PRIMARY KEY AUTOINCREMENT,
                source_code TEXT,
                source_vocabulary TEXT,
                target_concept_id INTEGER,
                target_concept_name TEXT,
                confidence_score REAL,
                hitl_status TEXT,
                approved_by TEXT,
                approved_at DATETIME,
                llm_rationale TEXT,
                themis_domain_routing TEXT,
                model_version TEXT,
                prompt_id TEXT,
                audit_link TEXT
            )`);

            // Auto-repair: Ensure columns added in later versions exist
            try {
                const info = await db.query(`PRAGMA table_info(concept_rationale)`);
                const cols = (info as any[]).map(c => c.name);
                const missing = [
                    { name: 'model_version', type: 'TEXT' },
                    { name: 'prompt_id', type: 'TEXT' },
                    { name: 'audit_link', type: 'TEXT' },
                    { name: 'source_vocabulary', type: 'TEXT' },
                    { name: 'confidence_score', type: 'REAL' },
                    { name: 'approved_by', type: 'TEXT' },
                    { name: 'approved_at', type: 'DATETIME' }
                ].filter(m => !cols.includes(m.name));

                for (const m of missing) {
                    await db.execute(`ALTER TABLE concept_rationale ADD COLUMN ${m.name} ${m.type}`).catch(() => {});
                }
            } catch (e) {
                console.warn("[OMOP Converter] Auto-repair schema failed:", e);
            }

            const statements = mappings.map(m => ({
                sql: `
                    INSERT INTO concept_rationale (
                        source_code, target_concept_id, target_concept_name, 
                        confidence_score, llm_rationale, hitl_status, 
                        approved_by, approved_at, themis_domain_routing,
                        model_version, prompt_id, audit_link
                    ) VALUES (?, ?, ?, ?, ?, 'APPROVED', ?, ?, ?, ?, ?, ?)
                `,
                args: [
                    m.source_value, 
                    m.proposed_concept_id, 
                    m.proposed_concept_name, 
                    Number.isFinite(m.confidence_score) ? m.confidence_score : 0,
                    m.llm_rationale || '',
                    user,
                    new Date().toISOString(),
                    m.domain_id || 'Observation',
                    m.model_version || 'Helix_v1',
                    m.prompt_id || 'default_clinical_grounding',
                    m.audit_link || `helix://audit/${Date.now()}`
                ]
            }));

            if (statements.length > 0) {
                await db.batch(statements);
            }
        } catch (err: any) {
            console.error('Failed to commit bulk mappings:', err);
            throw new Error(`Database bulk commit failed: ${err.message}`);
        }
    }

    private extractFromFuzzyMatch(obj: any, keys: string[]): any {
        const objKeys = Object.keys(obj);
        for (const k of keys) {
            const foundKey = objKeys.find(ok => ok.toLowerCase() === k.toLowerCase());
            if (foundKey && obj[foundKey] !== null && obj[foundKey] !== undefined) return obj[foundKey];
        }
        return null;
    }

    /**
     * Provisions the full OMOP 5.4 Target Schema by parsing the provided DDL.
     * Maps PostgreSQL dialects to SQLite/Turso.
     */
    async provisionTargetSchema(): Promise<{ success: boolean; tablesCreated: number }> {
        const ddlPath = '/Users/nan/Documents/Projects/unified-cdo-os/infrastructure/omop/OMOPCDM_postgresql_5.4_ddl.sql';
        try {
            const fs = require('fs');
            let ddl = fs.readFileSync(ddlPath, 'utf8');

            // 1. Clean DDL: Remove PostgreSQL-specific hints and variables
            ddl = ddl.replace(/@cdmDatabaseSchema\./g, 'omop_');
            ddl = ddl.replace(/--HINT.*/g, '');
            
            // 2. Dialect Translation: PostgreSQL -> SQLite
            ddl = ddl.replace(/\bvarchar\(\d+\)/gi, 'TEXT');
            ddl = ddl.replace(/\binteger\b/gi, 'INTEGER');
            ddl = ddl.replace(/\bbigint\b/gi, 'INTEGER');
            ddl = ddl.replace(/\bTIMESTAMP\b/gi, 'TEXT');
            ddl = ddl.replace(/\bdate\b/gi, 'TEXT');
            ddl = ddl.replace(/\bnumeric\b/gi, 'REAL');
            ddl = ddl.replace(/\bserial\b/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT');
            
            // Special handling for OMOP PKs in SQLite: find the first integer id and make it PK autoincrement
            // Targeting the first column in the table definition
            ddl = ddl.replace(/(\(\s*\w+_id)\s+integer\s+not\s+null/gi, '$1 INTEGER PRIMARY KEY AUTOINCREMENT');
            ddl = ddl.replace(/(\(\s*\w+_id)\s+INTEGER\s+NOT\s+NULL/gi, '$1 INTEGER PRIMARY KEY AUTOINCREMENT');

            const statements = ddl.split(';')
                .map((s: string) => s.trim())
                .filter((s: string) => s.length > 0 && s.toUpperCase().includes('CREATE TABLE'))
                .map((s: string) => {
                    const stmt = s.toLowerCase().replace(/create table/gi, 'CREATE TABLE IF NOT EXISTS');
                    // Helix Provenance Injection: Add source_lineage_id to every target table
                    return stmt.replace(/\s*\)$/, ', source_lineage_id INTEGER)');
                });

            for (const stmt of statements) {
                try {
                    // Extract table name to drop it first for a clean slate during hardening
                    const tableNameMatch = stmt.match(/create table if not exists\s+(\w+)/i);
                    if (tableNameMatch) {
                        await db.execute(`DROP TABLE IF EXISTS ${tableNameMatch[1]}`);
                    }
                    
                    await db.execute(stmt);
                } catch (err: any) {
                    console.error('[OMOP Provision] Statement Failed:', err);
                    throw err;
                }
            }

            const createdTables = await db.query("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'omop_%'");
            console.log(`[OMOP Provision] Success. Tables in DB: ${createdTables.map(t => t.name).join(', ')}`);

            return { success: true, tablesCreated: statements.length };
        } catch (err: any) {
            console.error('[OMOP Provision] DDL Execution Failed:', err);
            throw new Error(`Schema provisioning failed: ${err.message}`);
        }
    }

    /**
     * Helix Cartographer v2: Robust Score-Based Schema Mapper
     * Extracts staging schema and generates a high-confidence declarative JSON mapping.
     */
    async generateSchemaMapping(tableName: string): Promise<Record<string, string>> {
        return this.schema.generateSchemaMapping(tableName);
    }

    /**
     * Microsoft Fabric-Style: Generates the Silver -> Gold Lakehouse SQL transformation payloads
     */
    async generateGoldTransformations(tableName: string): Promise<any> {
        // Run AI / Heuristic Schema Mapping to build declarative PyOMOP JSON mapping
        const mappingJson = await this.generateSchemaMapping(tableName);

        const transformations = {
            agent_mapping: JSON.stringify(mappingJson, null, 2),
            transforms: [
                {
                    target_table: 'condition_occurrence',
                    sql_logic: `
-- OMOP CDM v5.4.0 condition_occurrence table generation from ${tableName}
INSERT INTO omop_condition_occurrence
SELECT
    NULL AS condition_occurrence_id,
    p.person_id AS person_id,
    cr.target_concept_id AS condition_concept_id,
    s.${mappingJson.date_column} AS condition_start_date,
    s.${mappingJson.date_column} AS condition_start_datetime,
    NULL AS condition_end_date,
    NULL AS condition_end_datetime,
    32020 AS condition_type_concept_id,
    NULL AS condition_status_concept_id,
    NULL AS stop_reason,
    NULL AS provider_id,
    v.visit_occurrence_id AS visit_occurrence_id,
    NULL AS visit_detail_id,
    s.${mappingJson.condition_source_value} AS condition_source_value,
    0 AS condition_source_concept_id,
    NULL AS condition_status_source_value
FROM ${tableName} s
INNER JOIN omop_person p ON s.${mappingJson.person_source_value} = p.person_source_value
INNER JOIN concept_rationale cr ON s.${mappingJson.condition_source_value} = cr.source_code
INNER JOIN omop_visit_occurrence v ON s.${mappingJson.visit_source_value} = v.visit_source_value
WHERE cr.hitl_status = 'APPROVED' AND cr.themis_domain_routing = 'Condition';
                    `.trim()
                },
                {
                    target_table: 'measurement',
                    sql_logic: `
-- OMOP CDM v5.4.0 measurement table generation from ${tableName}
INSERT INTO omop_measurement
SELECT
    NULL AS measurement_id,
    p.person_id AS person_id,
    cr.target_concept_id AS measurement_concept_id,
    s.${mappingJson.date_column} AS measurement_date,
    s.${mappingJson.date_column} AS measurement_datetime,
    NULL AS measurement_time,
    5001 AS measurement_type_concept_id,
    NULL AS operator_concept_id,
    CAST(s.${mappingJson.measurement_value} AS FLOAT) AS value_as_number,
    0 AS value_as_concept_id,
    0 AS unit_concept_id,
    NULL AS range_low,
    NULL AS range_high,
    NULL AS provider_id,
    v.visit_occurrence_id AS visit_occurrence_id,
    NULL AS visit_detail_id,
    s.${mappingJson.measurement_source_value} AS measurement_source_value,
    0 AS measurement_source_concept_id,
    s.${mappingJson.measurement_unit} AS unit_source_value,
    s.${mappingJson.measurement_value} AS value_source_value
FROM ${tableName} s
INNER JOIN omop_person p ON s.${mappingJson.person_source_value} = p.person_source_value
INNER JOIN concept_rationale cr ON s.${mappingJson.measurement_source_value} = cr.source_code
INNER JOIN omop_visit_occurrence v ON s.${mappingJson.visit_source_value} = v.visit_source_value
WHERE cr.hitl_status = 'APPROVED' AND cr.themis_domain_routing = 'Measurement';
                    `.trim()
                }
            ]
        };

        return transformations;
    }

    /**
     * Data Movement Execution: Extracts rows from the staging table, maps them to OMOP gold logic, and locally persists them
     */
    /**
     * Data Movement Execution (Declarative v2): 
     * Extracts rows from the staging table, maps them to OMOP gold logic via DeclarativeEngine.
     */
    async executeGoldTransformations(tableName: string): Promise<any> {
        const { declarativeEngine } = require('../etl/declarative-engine');
        
        // 1. Provision the full schema if not yet present
        await this.provisionTargetSchema();
        
        const safeTableName = tableName.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
        const mappingJson = await this.schema.generateSchemaMapping(tableName);
        
        // 2. Build the Enterprise Manifest (Declarative Contract)
        const manifest = {
            manifest_id: `omop_v5.4_${safeTableName}`,
            source_table: safeTableName,
            steps: [
                {
                    target_table: 'omop_condition_occurrence',
                    domain_id: 'Condition',
                    mappings: {
                        condition_concept_id: '$TARGET_CONCEPT_ID',
                        condition_source_value: '$SOURCE_VALUE',
                        condition_start_date: mappingJson.date_column || 'date',
                    }
                },
                {
                    target_table: 'omop_measurement',
                    domain_id: 'Measurement',
                    mappings: {
                        measurement_concept_id: '$TARGET_CONCEPT_ID',
                        measurement_source_value: '$SOURCE_VALUE',
                        measurement_date: mappingJson.date_column || 'date',
                        value_as_number: mappingJson.measurement_value || 'value',
                    }
                },
                {
                    target_table: 'omop_drug_exposure',
                    domain_id: 'Drug',
                    mappings: {
                        drug_concept_id: '$TARGET_CONCEPT_ID',
                        drug_source_value: '$SOURCE_VALUE',
                        drug_exposure_start_date: mappingJson.date_column || 'date',
                    }
                }
            ],
            options: { batch_size: 5000 }
        };

        // 3. Helix Hardening: Ensure referential integrity for persons via autonomous extraction
        const { demographicExtractor } = require('./omop/demographic-extractor');
        const sourceRows = await db.query(`SELECT * FROM ${safeTableName}`);
        
        // Batch Extraction: Scan for persons and demographics
        const personRecords = new Map<string, any>();
        for (const row of sourceRows.slice(0, 1000) as any[]) {
            const pValue = row[mappingJson.person_source_value];
            if (!pValue || personRecords.has(pValue)) continue;

            const snippet = `Birth Year: ${row[mappingJson.birth_year_column] || 'Unknown'} | Gender: ${row[mappingJson.gender_column] || 'Unknown'} | Note: ${row.summary || row.history || ''}`;
            const demographics = await demographicExtractor.extractFromText(snippet);
            
            personRecords.set(pValue, {
                gender_id: demographics.gender_concept_id || 0,
                yob: demographics.year_of_birth || 1980,
                confidence: demographics.confidence
            });
        }
        
        const sourcePersons = [...new Set(sourceRows.map((s: any) => s[mappingJson.person_source_value]))].filter(Boolean);
        if (sourcePersons.length > 0) {
            const personBatch = sourcePersons.map(pValue => {
                const enriched = personRecords.get(pValue as string) || { gender_id: 8532, yob: 1980 }; // Default Female 1980 if extraction fails
                return {
                    sql: `INSERT OR IGNORE INTO omop_person (person_source_value, gender_concept_id, year_of_birth, race_concept_id, ethnicity_concept_id) VALUES (?, ?, ?, ?, ?)`,
                    args: [pValue, enriched.gender_id, enriched.yob, 0, 0]
                };
            });
            await db.batch(personBatch);
        }
        
        const persons = await db.query(`SELECT person_id, person_source_value FROM omop_person`);
        const pMap = Object.fromEntries(persons.map(p => [p.person_source_value, p.person_id]));

        // 4. Grounding High-Confidence Bypass (>98% Confidence)
        const rationaleRows = await db.query(`SELECT source_code, target_concept_id, themis_domain_routing, confidence_score FROM concept_rationale WHERE hitl_status = 'APPROVED' OR confidence_score > 0.98`).catch(() => []);
        const conceptMap = new Map();
        rationaleRows.forEach((r: any) => { conceptMap.set(r.source_code, { id: r.target_concept_id, domain: r.themis_domain_routing }); });

        // 5. Execute HTDE (High-Throughput Declarative Engine)
        return declarativeEngine.executeManifest(manifest as any, conceptMap, pMap);
    }

    /**
     * Retrieves random rows from the staging table and corresponding rows from the generated OMOP tables
     */
    async getQASamples(tableName: string, limit: number = 100): Promise<any> {
        const safeTableName = tableName.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
        
        const mappingJson = await this.generateSchemaMapping(safeTableName);
        const rawRows = await db.query(`SELECT * FROM ${safeTableName} ORDER BY RANDOM() LIMIT ${limit}`);
        
        // Performance: Pre-fetch rationales for the sampled rows to avoid N+1 queries
        const sourceCodes = rawRows.map(r => this.extractFromFuzzyMatch(r, [
            mappingJson.condition_source_value, 
            mappingJson.drug_source_value, 
            mappingJson.procedure_source_value,
            mappingJson.measurement_source_value
        ])).filter(Boolean);

        const memoryMap = new Map();
        if (sourceCodes.length > 0) {
            const placeholders = sourceCodes.map(() => '?').join(',');
            const memoryRows = await db.query(`SELECT * FROM concept_rationale WHERE source_code IN (${placeholders})`, sourceCodes).catch(() => []);
            memoryRows.forEach((row: any) => memoryMap.set(row.source_code, row));
        }

        const results = [];
        const logsToCommit: GroundedMappingResult[] = [];

        for (const raw of rawRows) {
            let targetConceptId = null;
            let conceptName = "";
            let domain = "Observation";

            const personId = this.extractFromFuzzyMatch(raw, [mappingJson.person_source_value, 'person_id', 'patient_id']) || "u_person";
            const normalizedSource = {
                ENCOUNTER_ID: this.extractFromFuzzyMatch(raw, [mappingJson.visit_source_value, 'encounter_id', 'visit_id']),
                SOURCE_CODE: this.extractFromFuzzyMatch(raw, [
                    mappingJson.condition_source_value, 
                    mappingJson.drug_source_value, 
                    mappingJson.procedure_source_value,
                    mappingJson.measurement_source_value,
                    'diagnosis_code', 'code', 'ndc', 'cpt', 'loinc'
                ]),
                SOURCE_DESCRIPTION: this.extractFromFuzzyMatch(raw, [
                    mappingJson.condition_description,
                    mappingJson.measurement_description,
                    mappingJson.drug_description,
                    mappingJson.procedure_description,
                    'diagnosis_description', 'description', 'term', 'full_descriptor'
                ]),
                PROVIDER_ID: this.extractFromFuzzyMatch(raw, ['PROVIDER_ID', 'provider_id', 'npi', 'provider_npi', 'practitioner_id']) || "N/A"
            };

            (normalizedSource as any).DIAGNOSIS_CODE = normalizedSource.SOURCE_CODE;
            (normalizedSource as any).DIAGNOSIS_DESCRIPTION = normalizedSource.SOURCE_DESCRIPTION;

            const sourceCode = normalizedSource.SOURCE_CODE;
            const sourceTerm = normalizedSource.SOURCE_DESCRIPTION;

            // Priority 1: Check Local Memory (Pre-fetched)
            const mem = memoryMap.get(sourceCode) || memoryMap.get(sourceTerm);
            if (mem) {
                targetConceptId = mem.target_concept_id;
                conceptName = mem.target_concept_name;
                domain = mem.themis_domain_routing;
            } else if (sourceCode) {
                // Priority 2: Check target tables (Limit to 1 for performance)
                const conditions = await db.query(`SELECT condition_concept_id FROM omop_condition_occurrence WHERE condition_source_value = ? LIMIT 1`, [sourceCode]).catch(() => []);
                const measurements = await db.query(`SELECT measurement_concept_id FROM omop_measurement WHERE measurement_source_value = ? LIMIT 1`, [sourceCode]).catch(() => []);
                
                targetConceptId = conditions[0]?.condition_concept_id || measurements[0]?.measurement_concept_id;
                if (conditions.length > 0) domain = "Condition";
                else if (measurements.length > 0) domain = "Measurement";
            }

            // Priority 3: Dynamic Grounding (Triggered only if absolutely missing)
            if (!targetConceptId && (sourceTerm || sourceCode)) {
                const uselessTerms = ['no description', 'n/a', 'unknown', 'none', 'null', 'undefined'];
                const isUselessDesc = sourceTerm && uselessTerms.some(t => sourceTerm.toLowerCase().includes(t));
                const termToGround = (isUselessDesc || !sourceTerm) ? (sourceCode as string) : (sourceTerm as string);
                
                if (termToGround && termToGround.length > 0) {
                    try {
                        let domainHint = undefined;
                        if (mappingJson.condition_source_value === sourceCode) domainHint = 'Condition';
                        else if (mappingJson.drug_source_value === sourceCode) domainHint = 'Drug';
                        else if (mappingJson.measurement_source_value === sourceCode) domainHint = 'Measurement';
                        
                        const grounded = await this.mapSourceValueToStandardConcept(termToGround, safeTableName, { baseUrl: 'https://athena.clinivisa.com' }, domainHint);
                        if (grounded && grounded.proposed_concept_id) {
                            targetConceptId = grounded.proposed_concept_id;
                            conceptName = grounded.proposed_concept_name || "";
                            domain = grounded.domain_id || (domainHint || "Observation");
                            logsToCommit.push(grounded);
                        }
                    } catch (e) {}
                }
            }

            results.push({
                ...raw,
                ...normalizedSource,
                target_concept_id: targetConceptId,
                target_concept_name: conceptName || (targetConceptId ? `Concept ${targetConceptId}` : `[Pending Mapping]`),
                domain: domain
            });
        }

        // Persistence: Commit any newly discovered mappings in a single batch
        if (logsToCommit.length > 0) {
            await this.bulkApproveAndCommit(logsToCommit, 'Helix_Cartographer_v2').catch(() => {});
        }

        return { samples: results };
    }

    /**
     * Semantic Grounding via Arborist (RAG-based)
     * This implements the "Agentic Middle Layer" recommended by the research.
     */
    async groundMappingSemantic(sourceTerm: string, creds: AthenaCredentials) {
        logger.info(`[OmopConverter] Semantic grounding for: "${sourceTerm}"`);
        
        try {
            // High-confidence resolve using hybrid local/live strategy
            const matches = await arboristBroker.resolveConcept(sourceTerm, creds);
            
            if (matches.length > 0) {
                return {
                    success: true,
                    matches: matches.slice(0, 3), // Return top 3
                    method: matches[0].score === 1.0 ? 'Direct' : 'Semantic-RAG'
                };
            }
            
            return {
                success: false,
                message: 'No semantic matches found above confidence threshold.'
            };
        } catch (error: any) {
            logger.error(`[OmopConverter] Arborist grounding failed: ${error.message}`);
            return { success: false, error: error.message };
        }
    }

    /**
     * Lineage Explorer Engine: Traces any OMOP row back to its staging source and its mapping rationale.
     * This satisfies the "Provenance & Auditability" requirement.
     */
    async getLineage(targetTable: string, targetId: number, stagingTableName: string) {
        logger.info(`[OmopLineage] Exploring lineage for ${targetTable} ID: ${targetId}`);

        // 1. Fetch the Gold record to find the source_lineage_id
        const goldResults = await db.query(`SELECT * FROM ${targetTable} WHERE ${targetTable.replace('omop_', '')}_id = ?`, [targetId]);
        if (goldResults.length === 0) throw new Error("Mapped record not found");
        const gold = goldResults[0];

        // 2. Fetch Staging Source
        const stagingId = gold.source_lineage_id;
        const sourceRows = await db.query(`SELECT * FROM ${stagingTableName} WHERE internal_id = ?`, [stagingId]);
        const source = sourceRows[0] || null;

        // 3. Fetch Mapping Rationale (AI Decision)
        const sourceCode = gold.condition_source_value || gold.measurement_source_value || gold.procedure_source_value || gold.observation_source_value;
        const rationaleRows = await db.query(`SELECT * FROM concept_rationale WHERE source_code = ? AND (target_concept_id = ? OR target_concept_id = ?)`, [sourceCode, gold.condition_concept_id || 0, gold.measurement_concept_id || 0]);
        const rationale = rationaleRows[0] || null;

        return {
            gold_record: gold,
            source_staging: source,
            mapping_audit: rationale,
            lineage_verified: !!(source && rationale)
        };
    }
}

export const omopAdapter = new OmopConverterAdapter();
