import { createHash, randomUUID } from "node:crypto";

import { z } from "zod";

const criterionClassSchema = z.enum(["inclusion", "exclusion", "outcome", "temporal", "other"]);

const cohortIntentCriterionSchema = z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    source: z.string().min(1).optional(),
    class: criterionClassSchema,
    confidence: z.number().min(0).max(1),
});

const mappingReviewDecisionSchema = z.object({
    term: z.string().min(1),
    decision: z.enum(["approved", "rejected"]),
});

const sectionClassificationSchema = z.object({
    method: z.string().min(1),
    found: z.boolean().optional(),
    start_page: z.number().int().nonnegative().optional(),
    end_page: z.number().int().nonnegative().optional(),
    confidence: z.number().min(0).max(1).optional(),
    reasoning: z.string().optional(),
    processing_time_ms: z.number().int().nonnegative().optional(),
});

const cohortIntentPayloadSchema = z.object({
    protocolId: z.string().min(1),
    title: z.string().min(1),
    summary: z.string(),
    population: z.string().optional(),
    intervention: z.string().optional(),
    comparator: z.string().optional(),
    outcome: z.string().optional(),
    criteria: z.array(cohortIntentCriterionSchema),
    assumptions: z.array(z.string()),
    unresolvedIssues: z.array(z.string()),
    provenance: z.object({
        extractionMethod: z.string().min(1),
        sourceFileName: z.string().optional(),
        sourcePreview: z.string().optional(),
        generatedAt: z.string().min(1),
    }),
    confidence: z.object({
        overall: z.number().min(0).max(1),
        criteriaCoverage: z.number().min(0).max(1),
    }),
    mappingReview: z
        .object({
            reviewedAt: z.string().min(1),
            decisions: z.array(mappingReviewDecisionSchema),
        })
        .optional(),
    sectionClassification: sectionClassificationSchema.optional(),
});

type CohortIntentPayload = z.infer<typeof cohortIntentPayloadSchema>;

const cohortDraftCriterionSchema = z.object({
    label: z.string().min(1),
    class: z.enum(["inclusion", "exclusion"]),
    domain: z.string().min(1).default("condition_occurrence"),
    operator: z.string().min(1).default("contains"),
    value: z.string().min(1),
});

const createCohortDefinitionDraftSchema = z.object({
    workspaceId: z.string().min(1),
    name: z.string().min(1),
    category: z.string().min(1).default("General"),
    description: z.string().optional(),
    tags: z.array(z.string().min(1)).default([]),
    createdBy: z.string().min(1),
    criteria: z.array(cohortDraftCriterionSchema).default([]),
    manualExclusions: z.array(z.string().min(1)).default([]),
});

type CreateCohortDefinitionDraftInput = z.infer<typeof createCohortDefinitionDraftSchema>;

type UploadTask = {
    title?: string;
    description?: string;
};

type BuildCohortIntentInput = {
    protocolId: string;
    protocolTitle?: string;
    description?: string;
    pico?: {
        population?: string;
        intervention?: string;
        comparator?: string;
        outcome?: string;
    } | null;
    tasks?: UploadTask[];
    extractionMethod?: string;
    sourceFileName?: string;
    sourcePreview?: string;
    sectionClassification?: z.infer<typeof sectionClassificationSchema>;
};

const PRIMARY_COHORT_SECTION_REGEX = /patient\s+inclusion\s*&\s*exclusion\s+criteria\s+for\s+primary\s+cohort/i;

function normalizeCriterionLabel(value: string): string {
    return value
        .replace(/^[\s\-•*]+/, "")
        .replace(/^\(?\d+[\).:-]\s*/, "")
        .replace(/^\(?[a-z]\)\s*/i, "")
        .replace(/\s+/g, " ")
        .trim();
}

function isLikelyNoiseCriterionLabel(value: string): boolean {
    const line = value.trim();
    const lowered = line.toLowerCase();

    if (!line) return true;
    if (/\|/.test(line)) return true;
    if (/\.{6,}/.test(line)) return true;
    if (/error!\s*bookmark\s*not\s*defined\.?/.test(lowered)) return true;
    if (/^(inclusion criteria|exclusion criteria|table of contents)$/i.test(line)) return true;

    return false;
}

function extractPrimaryCohortWindow(text: string): string {
    if (!text.trim()) return "";

    const match = PRIMARY_COHORT_SECTION_REGEX.exec(text);
    if (!match) return text;

    const start = Math.max(0, match.index - 120);
    const candidate = text.slice(start, start + 14000);
    return candidate;
}

function parseCriteriaFromSectionText(text: string) {
    const windowText = extractPrimaryCohortWindow(text);
    const lines = windowText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

    const inclusion: string[] = [];
    const exclusion: string[] = [];
    let mode: "inclusion" | "exclusion" | null = null;

    for (const line of lines) {
        const lowered = line.toLowerCase();

        const hasInclusionHeading = /\binclusion\s+criteria\b/.test(lowered);
        const hasExclusionHeading = /\bexclusion\s+criteria\b/.test(lowered);

        // Mixed section titles like "Inclusion & Exclusion Criteria" are not directional.
        if (hasInclusionHeading && hasExclusionHeading) {
            continue;
        }

        if (hasInclusionHeading) {
            mode = "inclusion";
            continue;
        }
        if (hasExclusionHeading) {
            mode = "exclusion";
            continue;
        }

        if (isLikelyNoiseCriterionLabel(line)) continue;

        // Stop parsing if we've entered a clearly different protocol section after capturing criteria.
        if (
            mode &&
            /\b(study\s+design|endpoints?|statistical|safety|references|appendix|schedule\s+of\s+assessments?)\b/i.test(line)
        ) {
            break;
        }

        if (!mode) continue;
        if (line.length < 8) continue;

        const cleaned = normalizeCriterionLabel(line)
            .replace(/\s*\.{6,}\s*\d+\s*$/g, "")
            .trim();
        if (!cleaned || cleaned.length < 8) continue;
        if (isLikelyNoiseCriterionLabel(cleaned)) continue;
        if (/^(inclusion criteria|exclusion criteria)$/i.test(cleaned)) continue;

        if (mode === "inclusion") inclusion.push(cleaned);
        if (mode === "exclusion") exclusion.push(cleaned);
    }

    return {
        inclusion: Array.from(new Set(inclusion)).slice(0, 20),
        exclusion: Array.from(new Set(exclusion)).slice(0, 20),
    };
}

let bootstrapPromise: Promise<void> | null = null;

function toStableKey(input: string) {
    const normalized = input
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    return normalized.length > 0 ? normalized : "cohort-definition";
}

function mapLegacyStatusToDefinitionStatus(status?: string) {
    const value = (status || "draft").toLowerCase();
    if (value === "saved" || value === "approved") return "approved";
    if (value === "archived") return "archived";
    if (value === "deprecated") return "deprecated";
    if (value === "in_review") return "in_review";
    return "draft";
}

function mapLegacyStatusToVersionState(status?: string) {
    const value = (status || "draft").toLowerCase();
    if (value === "saved" || value === "approved") return "released";
    if (value === "deprecated" || value === "archived") return "retired";
    return "draft";
}

type SeedCohortDefinitionBlueprint = {
    routeId: string;
    name: string;
    category: string;
    status: "validated" | "draft";
    summary: string;
    tags: string[];
    criteria: Array<{
        label: string;
        class: "inclusion" | "exclusion";
        domain: string;
        operator: string;
        value: string;
    }>;
};

const seedCohortDefinitionBlueprints: SeedCohortDefinitionBlueprint[] = [
    {
        routeId: "COH-T2D-001",
        name: "T2D Adult Population",
        category: "Diabetes",
        status: "validated",
        summary: "Type 2 diabetes patients >=18 years with HbA1c >=7.0% and no prior insulin use",
        tags: ["T2D", "Adult", "Treatment-naive"],
        criteria: [
            {
                label: "Type 2 diabetes diagnosis",
                class: "inclusion",
                domain: "condition_occurrence",
                operator: "contains",
                value: "E11",
            },
            {
                label: "HbA1c >= 7.0%",
                class: "inclusion",
                domain: "measurement",
                operator: ">=",
                value: "7.0",
            },
            {
                label: "No prior insulin use",
                class: "exclusion",
                domain: "drug_exposure",
                operator: "contains",
                value: "insulin",
            },
        ],
    },
    {
        routeId: "COH-CVD-002",
        name: "High CV Risk Population",
        category: "Cardiovascular",
        status: "validated",
        summary: "Patients with history of MI, stroke, or PAD within past 3 years",
        tags: ["CV Risk", "Secondary Prevention"],
        criteria: [
            {
                label: "History of MI, stroke, or PAD",
                class: "inclusion",
                domain: "condition_occurrence",
                operator: "contains",
                value: "MI|stroke|PAD",
            },
            {
                label: "Event within last 3 years",
                class: "inclusion",
                domain: "observation_period",
                operator: "within_last_years",
                value: "3",
            },
        ],
    },
    {
        routeId: "COH-RA-003",
        name: "RA Biologic-Naive",
        category: "Immunology",
        status: "validated",
        summary: "Rheumatoid arthritis patients with no prior biologic DMARD exposure",
        tags: ["RA", "Biologic-naive", "DMARD"],
        criteria: [
            {
                label: "Rheumatoid arthritis diagnosis",
                class: "inclusion",
                domain: "condition_occurrence",
                operator: "contains",
                value: "rheumatoid arthritis",
            },
            {
                label: "No prior biologic DMARD",
                class: "exclusion",
                domain: "drug_exposure",
                operator: "contains",
                value: "biologic DMARD",
            },
        ],
    },
    {
        routeId: "COH-ONC-004",
        name: "NSCLC 1L Treatment",
        category: "Oncology",
        status: "draft",
        summary: "Advanced NSCLC patients initiating first-line systemic therapy",
        tags: ["NSCLC", "1L", "Advanced"],
        criteria: [
            {
                label: "Advanced NSCLC diagnosis",
                class: "inclusion",
                domain: "condition_occurrence",
                operator: "contains",
                value: "NSCLC",
            },
            {
                label: "First-line systemic therapy",
                class: "inclusion",
                domain: "drug_exposure",
                operator: "contains",
                value: "systemic therapy",
            },
        ],
    },
    {
        routeId: "COH-GLP1-005",
        name: "GLP-1 Initiators",
        category: "Obesity/Diabetes",
        status: "validated",
        summary: "Patients starting GLP-1 RA therapy with BMI >=30 or >=27 with comorbidity",
        tags: ["GLP-1", "Obesity", "T2D"],
        criteria: [
            {
                label: "Initiated GLP-1 RA therapy",
                class: "inclusion",
                domain: "drug_exposure",
                operator: "contains",
                value: "GLP-1",
            },
            {
                label: "BMI threshold met",
                class: "inclusion",
                domain: "measurement",
                operator: ">=",
                value: "27",
            },
        ],
    },
];

function shouldSeedMockDefinitions(workspaceId: string): boolean {
    return workspaceId.toLowerCase().startsWith("helix-user-");
}

function workspaceSeedSuffix(workspaceId: string): string {
    return createHash("sha1").update(workspaceId).digest("hex").slice(0, 8);
}

function mapSeedStatusToDefinitionStatus(status: "validated" | "draft"): "approved" | "draft" {
    return status === "validated" ? "approved" : "draft";
}

function mapSeedStatusToLifecycleState(status: "validated" | "draft"): "released" | "draft" {
    return status === "validated" ? "released" : "draft";
}

function isDemoCohortSeedingEnabled(): boolean {
    return process.env.HELIX_ENABLE_COHORT_DEMO_SEEDS === "true";
}

export async function ensureDemoCohortDefinitionSeeds(workspaceId: string) {
    if (!isDemoCohortSeedingEnabled() || !shouldSeedMockDefinitions(workspaceId)) {
        return;
    }

    const db = await getDb();
    const existingCountRows = await db.query(
        `SELECT COUNT(1) AS total
         FROM cohort_definitions
         WHERE workspace_id = ?`,
        [workspaceId]
    );

    const existingCount = Number((existingCountRows[0] as { total?: number } | undefined)?.total || 0);
    if (existingCount > 0) {
        return;
    }

    const now = new Date().toISOString();
    const seedSuffix = workspaceSeedSuffix(workspaceId);

    await withDbTransaction(async (tx) => {
        for (const blueprint of seedCohortDefinitionBlueprints) {
            const definitionId = `cohort-def-seed-${blueprint.routeId.toLowerCase()}-${seedSuffix}`;
            const versionId = `cohort-def-ver-seed-${blueprint.routeId.toLowerCase()}-${seedSuffix}`;
            const definitionStatus = mapSeedStatusToDefinitionStatus(blueprint.status);
            const lifecycleState = mapSeedStatusToLifecycleState(blueprint.status);
            const stableKey = `${toStableKey(blueprint.name)}-${seedSuffix}`;

            await tx.execute(
                `INSERT OR IGNORE INTO cohort_definitions (
                    id, stable_key, legacy_source_entry_id, workspace_id, name, clinical_domain, phenotype_type, status,
                    owner_team, intended_use, summary, current_version_id, created_by, created_at, updated_by, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    definitionId,
                    stableKey,
                    null,
                    workspaceId,
                    blueprint.name,
                    blueprint.category,
                    "rule_based",
                    definitionStatus,
                    "Evidence Ops",
                    `seed:${blueprint.routeId}`,
                    blueprint.summary,
                    versionId,
                    "seed-system",
                    now,
                    "seed-system",
                    now,
                ]
            );

            await tx.execute(
                `INSERT OR IGNORE INTO cohort_definition_versions (
                    id, cohort_definition_id, version_no, version_label, lifecycle_state, rationale,
                    logic_expression_type, logic_snapshot_json, attrition_notes, created_by, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    versionId,
                    definitionId,
                    1,
                    "v1",
                    lifecycleState,
                    "Seeded persisted cohort definition for cohort-library detail shell",
                    "mixed",
                    JSON.stringify({
                        source: "seeded_mock_definition",
                        routeId: blueprint.routeId,
                        summary: blueprint.summary,
                    }),
                    null,
                    "seed-system",
                    now,
                ]
            );

            const inclusion = blueprint.criteria.filter((criterion) => criterion.class === "inclusion");
            const exclusion = blueprint.criteria.filter((criterion) => criterion.class === "exclusion");

            const insertionPlans: Array<{
                ruleName: string;
                description: string;
                ruleOrder: number;
                required: 0 | 1;
                groupOperator: "all" | "any";
                criteria: SeedCohortDefinitionBlueprint["criteria"];
            }> = [
                {
                    ruleName: "Inclusion Criteria",
                    description: "Seed inclusion criteria",
                    ruleOrder: 1,
                    required: 1,
                    groupOperator: "all",
                    criteria: inclusion,
                },
                {
                    ruleName: "Exclusion Criteria",
                    description: "Seed exclusion criteria",
                    ruleOrder: 2,
                    required: 0,
                    groupOperator: "any",
                    criteria: exclusion,
                },
            ];

            for (const plan of insertionPlans) {
                if (plan.criteria.length === 0) continue;

                const ruleId = `cohort-rule-seed-${randomUUID()}`;
                await tx.execute(
                    `INSERT OR IGNORE INTO cohort_inclusion_rules (
                        id, cohort_definition_version_id, rule_name, rule_description, rule_order, criteria_group_operator,
                        is_required, attrition_tracking_enabled
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        ruleId,
                        versionId,
                        plan.ruleName,
                        plan.description,
                        plan.ruleOrder,
                        plan.groupOperator,
                        plan.required,
                        1,
                    ]
                );

                for (let index = 0; index < plan.criteria.length; index += 1) {
                    const criterion = plan.criteria[index];
                    await tx.execute(
                        `INSERT OR IGNORE INTO cohort_rule_criteria (
                            id, inclusion_rule_id, criterion_order, criterion_domain, concept_set_version_id,
                            occurrence_operator, occurrence_count_min, occurrence_count_max, value_constraints_json,
                            criteria_attributes_json
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                        [
                            `cohort-criterion-seed-${randomUUID()}`,
                            ruleId,
                            index + 1,
                            criterion.domain,
                            null,
                            "at_least",
                            1,
                            null,
                            JSON.stringify({ operator: criterion.operator, value: criterion.value }),
                            JSON.stringify({ label: criterion.label, class: criterion.class }),
                        ]
                    );
                }
            }

            for (const tag of blueprint.tags) {
                await tx.execute(
                    `INSERT OR IGNORE INTO cohort_definition_tags (id, cohort_definition_id, tag) VALUES (?, ?, ?)`,
                    [`cohort-tag-seed-${randomUUID()}`, definitionId, tag]
                );
            }
        }
    });
}

async function ensureNormalizedCohortDefinitionTables() {
    const db = await getDb();

    await db.execute(
        `CREATE TABLE IF NOT EXISTS cohort_definitions (
            id TEXT PRIMARY KEY,
            stable_key TEXT NOT NULL UNIQUE,
            legacy_source_entry_id TEXT UNIQUE,
            workspace_id TEXT NOT NULL,
            name TEXT NOT NULL,
            clinical_domain TEXT,
            phenotype_type TEXT NOT NULL DEFAULT 'rule_based',
            status TEXT NOT NULL DEFAULT 'draft',
            owner_team TEXT,
            intended_use TEXT,
            summary TEXT,
            current_version_id TEXT,
            created_by TEXT,
            created_at TEXT NOT NULL,
            updated_by TEXT,
            updated_at TEXT NOT NULL
        )`
    );

    await db.execute(
        `CREATE TABLE IF NOT EXISTS cohort_definition_versions (
            id TEXT PRIMARY KEY,
            cohort_definition_id TEXT NOT NULL,
            version_no INTEGER NOT NULL,
            version_label TEXT,
            lifecycle_state TEXT NOT NULL DEFAULT 'draft',
            rationale TEXT,
            logic_expression_type TEXT NOT NULL DEFAULT 'mixed',
            logic_snapshot_json TEXT NOT NULL,
            attrition_notes TEXT,
            created_by TEXT,
            created_at TEXT NOT NULL,
            UNIQUE(cohort_definition_id, version_no),
            FOREIGN KEY (cohort_definition_id) REFERENCES cohort_definitions(id) ON DELETE CASCADE
        )`
    );

    await db.execute(
        `CREATE TABLE IF NOT EXISTS cohort_concept_sets (
            id TEXT PRIMARY KEY,
            cohort_definition_version_id TEXT NOT NULL,
            name TEXT NOT NULL,
            description TEXT,
            vocabulary_scope TEXT NOT NULL DEFAULT 'standard_only',
            owner_team TEXT,
            created_by TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (cohort_definition_version_id) REFERENCES cohort_definition_versions(id) ON DELETE CASCADE
        )`
    );

    await db.execute(
        `CREATE TABLE IF NOT EXISTS cohort_concept_set_versions (
            id TEXT PRIMARY KEY,
            cohort_concept_set_id TEXT NOT NULL,
            version_no INTEGER NOT NULL,
            expression_json TEXT NOT NULL,
            source_system TEXT,
            source_reference TEXT,
            created_by TEXT,
            created_at TEXT NOT NULL,
            UNIQUE(cohort_concept_set_id, version_no),
            FOREIGN KEY (cohort_concept_set_id) REFERENCES cohort_concept_sets(id) ON DELETE CASCADE
        )`
    );

    await db.execute(
        `CREATE TABLE IF NOT EXISTS cohort_concept_set_items (
            id TEXT PRIMARY KEY,
            cohort_concept_set_version_id TEXT NOT NULL,
            concept_id INTEGER NOT NULL,
            concept_name TEXT,
            domain_id TEXT,
            vocabulary_id TEXT,
            standard_concept TEXT,
            include_descendants INTEGER NOT NULL DEFAULT 1,
            include_mapped INTEGER NOT NULL DEFAULT 0,
            is_excluded INTEGER NOT NULL DEFAULT 0,
            UNIQUE(cohort_concept_set_version_id, concept_id, is_excluded),
            FOREIGN KEY (cohort_concept_set_version_id) REFERENCES cohort_concept_set_versions(id) ON DELETE CASCADE
        )`
    );

    await db.execute(
        `CREATE TABLE IF NOT EXISTS cohort_entry_events (
            id TEXT PRIMARY KEY,
            cohort_definition_version_id TEXT NOT NULL UNIQUE,
            event_domain TEXT NOT NULL,
            primary_concept_set_version_id TEXT,
            event_occurrence_rule TEXT NOT NULL DEFAULT 'all_events',
            observation_lookback_days INTEGER,
            observation_lookforward_days INTEGER,
            additional_attributes_json TEXT,
            FOREIGN KEY (cohort_definition_version_id) REFERENCES cohort_definition_versions(id) ON DELETE CASCADE,
            FOREIGN KEY (primary_concept_set_version_id) REFERENCES cohort_concept_set_versions(id)
        )`
    );

    await db.execute(
        `CREATE TABLE IF NOT EXISTS cohort_inclusion_rules (
            id TEXT PRIMARY KEY,
            cohort_definition_version_id TEXT NOT NULL,
            rule_name TEXT NOT NULL,
            rule_description TEXT,
            rule_order INTEGER NOT NULL,
            criteria_group_operator TEXT NOT NULL DEFAULT 'all',
            is_required INTEGER NOT NULL DEFAULT 1,
            attrition_tracking_enabled INTEGER NOT NULL DEFAULT 1,
            FOREIGN KEY (cohort_definition_version_id) REFERENCES cohort_definition_versions(id) ON DELETE CASCADE
        )`
    );

    await db.execute(
        `CREATE TABLE IF NOT EXISTS cohort_rule_criteria (
            id TEXT PRIMARY KEY,
            inclusion_rule_id TEXT NOT NULL,
            criterion_order INTEGER NOT NULL,
            criterion_domain TEXT NOT NULL,
            concept_set_version_id TEXT,
            occurrence_operator TEXT,
            occurrence_count_min INTEGER,
            occurrence_count_max INTEGER,
            value_constraints_json TEXT,
            criteria_attributes_json TEXT,
            FOREIGN KEY (inclusion_rule_id) REFERENCES cohort_inclusion_rules(id) ON DELETE CASCADE,
            FOREIGN KEY (concept_set_version_id) REFERENCES cohort_concept_set_versions(id)
        )`
    );

    await db.execute(
        `CREATE TABLE IF NOT EXISTS cohort_temporal_constraints (
            id TEXT PRIMARY KEY,
            criterion_id TEXT NOT NULL,
            anchor_event TEXT NOT NULL DEFAULT 'index_date',
            start_offset_days INTEGER,
            end_offset_days INTEGER,
            window_type TEXT NOT NULL DEFAULT 'relative',
            temporal_operator TEXT NOT NULL DEFAULT 'during',
            FOREIGN KEY (criterion_id) REFERENCES cohort_rule_criteria(id) ON DELETE CASCADE
        )`
    );

    await db.execute(
        `CREATE TABLE IF NOT EXISTS cohort_exit_rules (
            id TEXT PRIMARY KEY,
            cohort_definition_version_id TEXT NOT NULL UNIQUE,
            exit_type TEXT NOT NULL,
            fixed_offset_days INTEGER,
            persistence_gap_days INTEGER,
            exit_concept_set_version_id TEXT,
            censoring_rules_json TEXT,
            FOREIGN KEY (cohort_definition_version_id) REFERENCES cohort_definition_versions(id) ON DELETE CASCADE,
            FOREIGN KEY (exit_concept_set_version_id) REFERENCES cohort_concept_set_versions(id)
        )`
    );

    await db.execute(
        `CREATE TABLE IF NOT EXISTS cohort_era_collapse_rules (
            id TEXT PRIMARY KEY,
            cohort_definition_version_id TEXT NOT NULL UNIQUE,
            collapse_enabled INTEGER NOT NULL DEFAULT 0,
            collapse_gap_days INTEGER,
            overlap_strategy TEXT,
            FOREIGN KEY (cohort_definition_version_id) REFERENCES cohort_definition_versions(id) ON DELETE CASCADE
        )`
    );

    await db.execute(
        `CREATE TABLE IF NOT EXISTS cohort_validations (
            id TEXT PRIMARY KEY,
            cohort_definition_version_id TEXT NOT NULL,
            validation_type TEXT NOT NULL,
            sensitivity REAL,
            specificity REAL,
            ppv REAL,
            npv REAL,
            sample_size INTEGER,
            validation_summary TEXT,
            validation_artifact_uri TEXT,
            performed_by TEXT,
            performed_at TEXT,
            FOREIGN KEY (cohort_definition_version_id) REFERENCES cohort_definition_versions(id) ON DELETE CASCADE
        )`
    );

    await db.execute(
        `CREATE TABLE IF NOT EXISTS cohort_review_decisions (
            id TEXT PRIMARY KEY,
            cohort_definition_version_id TEXT NOT NULL,
            decision TEXT NOT NULL,
            reviewer_role TEXT,
            reviewer_id TEXT,
            comments TEXT,
            decided_at TEXT NOT NULL,
            FOREIGN KEY (cohort_definition_version_id) REFERENCES cohort_definition_versions(id) ON DELETE CASCADE
        )`
    );

    await db.execute(
        `CREATE TABLE IF NOT EXISTS cohort_definition_tags (
            id TEXT PRIMARY KEY,
            cohort_definition_id TEXT NOT NULL,
            tag TEXT NOT NULL,
            UNIQUE(cohort_definition_id, tag),
            FOREIGN KEY (cohort_definition_id) REFERENCES cohort_definitions(id) ON DELETE CASCADE
        )`
    );

    await db.execute(
        `CREATE TABLE IF NOT EXISTS cohort_lineage_links (
            id TEXT PRIMARY KEY,
            cohort_definition_version_id TEXT NOT NULL,
            source_type TEXT NOT NULL,
            source_id_or_uri TEXT NOT NULL,
            relation_type TEXT NOT NULL,
            notes TEXT,
            FOREIGN KEY (cohort_definition_version_id) REFERENCES cohort_definition_versions(id) ON DELETE CASCADE
        )`
    );

    await db.execute(
        `CREATE INDEX IF NOT EXISTS idx_cohort_definitions_workspace_status
         ON cohort_definitions(workspace_id, status)`
    );
    await db.execute(
        `CREATE INDEX IF NOT EXISTS idx_cohort_definition_versions_lookup
         ON cohort_definition_versions(cohort_definition_id, version_no DESC)`
    );
    await db.execute(
        `CREATE INDEX IF NOT EXISTS idx_cohort_inclusion_rules_order
         ON cohort_inclusion_rules(cohort_definition_version_id, rule_order)`
    );
}

async function migrateLegacyCohortLibraryEntries() {
    const db = await getDb();
    const legacyRows = await db.query(
        `SELECT id, workspace_id, title, summary, status, definition_json, created_by, created_at, updated_at
         FROM cohort_library_entries`
    );

    for (const row of legacyRows as Array<any>) {
        const existing = await db.query(
            `SELECT id FROM cohort_definitions WHERE legacy_source_entry_id = ? LIMIT 1`,
            [row.id]
        );
        if (existing.length > 0) continue;

        const definitionId = `cohort-def-${randomUUID()}`;
        const versionId = `cohort-def-ver-${randomUUID()}`;
        const createdAt = row.created_at || new Date().toISOString();
        const updatedAt = row.updated_at || createdAt;
        const definitionStatus = mapLegacyStatusToDefinitionStatus(row.status);
        const versionState = mapLegacyStatusToVersionState(row.status);

        let parsedDefinition: any = {};
        try {
            parsedDefinition = row.definition_json ? JSON.parse(row.definition_json) : {};
        } catch {
            parsedDefinition = {
                legacyDefinitionJson: row.definition_json,
                parseError: "Failed to parse legacy definition_json",
            };
        }

        const stableKey = `${toStableKey(row.title || "cohort-definition")}-${String(row.id).slice(-8)}`;
        await db.execute(
            `INSERT INTO cohort_definitions (
                id, stable_key, legacy_source_entry_id, workspace_id, name, clinical_domain, phenotype_type, status,
                owner_team, intended_use, summary, current_version_id, created_by, created_at, updated_by, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                definitionId,
                stableKey,
                row.id,
                row.workspace_id,
                row.title || "Legacy Cohort Definition",
                null,
                "rule_based",
                definitionStatus,
                null,
                "target",
                row.summary || "",
                null,
                row.created_by || "legacy-migration",
                createdAt,
                row.created_by || "legacy-migration",
                updatedAt,
            ]
        );

        await db.execute(
            `INSERT INTO cohort_definition_versions (
                id, cohort_definition_id, version_no, version_label, lifecycle_state, rationale,
                logic_expression_type, logic_snapshot_json, attrition_notes, created_by, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                versionId,
                definitionId,
                1,
                "legacy-import",
                versionState,
                "Imported from legacy cohort_library_entries",
                "mixed",
                JSON.stringify({
                    source: "cohort_library_entries",
                    sourceId: row.id,
                    legacyDefinition: parsedDefinition,
                }),
                null,
                row.created_by || "legacy-migration",
                createdAt,
            ]
        );

        await db.execute(
            `UPDATE cohort_definitions SET current_version_id = ?, updated_at = ? WHERE id = ?`,
            [versionId, updatedAt, definitionId]
        );
    }
}

async function ensureCohortLibraryTables() {
    const db = await getDb();
    await db.execute(
        `CREATE TABLE IF NOT EXISTS cohort_library_entries (
            id TEXT PRIMARY KEY,
            workspace_id TEXT NOT NULL,
            source_type TEXT NOT NULL,
            source_artifact_id TEXT,
            title TEXT NOT NULL,
            summary TEXT NOT NULL DEFAULT '',
            category TEXT NOT NULL DEFAULT 'protocol-derived',
            status TEXT NOT NULL DEFAULT 'draft',
            definition_json TEXT NOT NULL,
            criteria_count INTEGER NOT NULL DEFAULT 0,
            usage_count INTEGER NOT NULL DEFAULT 0,
            created_by TEXT,
            verified_by TEXT,
            verified_at TEXT,
            last_used_at TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            UNIQUE(workspace_id, source_type, source_artifact_id)
        )`
    );

    await db.execute(
        `CREATE TABLE IF NOT EXISTS cohort_library_entry_tags (
            cohort_entry_id TEXT NOT NULL,
            tag TEXT NOT NULL,
            created_at TEXT NOT NULL,
            PRIMARY KEY (cohort_entry_id, tag),
            FOREIGN KEY (cohort_entry_id) REFERENCES cohort_library_entries(id) ON DELETE CASCADE
        )`
    );

    await db.execute(
        `CREATE INDEX IF NOT EXISTS idx_cohort_library_entries_workspace_updated
         ON cohort_library_entries(workspace_id, updated_at DESC)`
    );
    await db.execute(
        `CREATE INDEX IF NOT EXISTS idx_cohort_library_entries_workspace_status
         ON cohort_library_entries(workspace_id, status)`
    );

    await ensureNormalizedCohortDefinitionTables();
}

async function getDb() {
    const mod = await import("@/lib/db");
    return mod.db;
}

async function withDbTransaction<T>(
    fn: (tx: Awaited<ReturnType<typeof getDb>>) => Promise<T>
): Promise<T> {
    const db = await getDb();
    const tx = await import("@/lib/db/transaction");
    return tx.withTransaction(db, fn);
}

async function ensureColumnExists(table: string, column: string, definition: string) {
    const db = await getDb();
    const rows = await db.query(`PRAGMA table_info(${table})`);
    const hasColumn = rows.some((row: any) => row?.name === column);
    if (!hasColumn) {
        await db.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    }
}

function payloadHash(payload: unknown) {
    return createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}

function inferCriterionClass(text: string): z.infer<typeof criterionClassSchema> {
    const lowered = text.toLowerCase();
    if (/exclude|exclusion|ineligible|must not/.test(lowered)) return "exclusion";
    if (/include|inclusion|eligible|must have|required/.test(lowered)) return "inclusion";
    if (/outcome|endpoint|efficacy|safety/.test(lowered)) return "outcome";
    if (/week|month|year|baseline|follow[- ]?up|lookback|washout|index/.test(lowered)) return "temporal";
    return "other";
}

function inferEligibilityClass(text: string): "inclusion" | "exclusion" {
    const lowered = text.toLowerCase();
    if (/exclude|exclusion|ineligible|must not|not eligible|other primary malignanc|prior exposure/.test(lowered)) {
        return "exclusion";
    }
    return "inclusion";
}

function sanitizeIntentCriteria(
    criteria: Array<z.infer<typeof cohortIntentCriterionSchema>>
): Array<z.infer<typeof cohortIntentCriterionSchema>> {
    const seen = new Set<string>();

    return criteria
        .map((criterion) => ({
            ...criterion,
            label: normalizeCriterionLabel(criterion.label),
        }))
        .filter((criterion) => {
            if (!criterion.label || criterion.label.length < 8) return false;
            if (isLikelyNoiseCriterionLabel(criterion.label)) return false;

            const key = `${criterion.class}:${criterion.label.toLowerCase()}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
}

export function buildCohortIntentPayload(input: BuildCohortIntentInput): CohortIntentPayload {
    const now = new Date().toISOString();
    const tasks = input.tasks || [];
    const sourcePreviewWindow = extractPrimaryCohortWindow(input.sourcePreview || "");

    const criteria = tasks
        .map((task, idx) => {
            const title = (task.title || "").trim();
            const description = (task.description || "").trim();
            const label = /^(inclusion criteria|exclusion criteria|eligibility criteria)$/i.test(title)
                ? (description || title)
                : (title || description);
            if (!label) return null;
            return {
                id: `criterion-${idx + 1}`,
                label,
                source: description || undefined,
                class: inferCriterionClass(`${task.title || ""} ${task.description || ""}`),
                confidence: 0.75,
            } as z.infer<typeof cohortIntentCriterionSchema>;
        })
        .filter((entry): entry is z.infer<typeof cohortIntentCriterionSchema> => Boolean(entry));

    const sourceText = input.sourcePreview || "";
    const extractedSectionCriteria = parseCriteriaFromSectionText(sourceText);
    const criteriaKeys = new Set(criteria.map((entry) => `${entry.class}:${entry.label.toLowerCase()}`));

    for (const label of extractedSectionCriteria.inclusion) {
        const key = `inclusion:${label.toLowerCase()}`;
        if (criteriaKeys.has(key)) continue;
        criteria.push({
            id: `criterion-${criteria.length + 1}`,
            label,
            source: "Patient Inclusion & Exclusion Criteria for Primary Cohort",
            class: "inclusion",
            confidence: 0.82,
        });
        criteriaKeys.add(key);
    }

    for (const label of extractedSectionCriteria.exclusion) {
        const key = `exclusion:${label.toLowerCase()}`;
        if (criteriaKeys.has(key)) continue;
        criteria.push({
            id: `criterion-${criteria.length + 1}`,
            label,
            source: "Patient Inclusion & Exclusion Criteria for Primary Cohort",
            class: "exclusion",
            confidence: 0.82,
        });
        criteriaKeys.add(key);
    }

    const sanitizedCriteria = sanitizeIntentCriteria(criteria);

    const assumptions: string[] = [];
    if (!input.pico?.population) assumptions.push("Population not explicitly extracted from protocol.");
    if (!input.pico?.intervention) assumptions.push("Intervention not explicitly extracted from protocol.");
    if (!input.pico?.outcome) assumptions.push("Outcome not explicitly extracted from protocol.");

    const unresolvedIssues: string[] = [];
    const eligibilityCount = sanitizedCriteria.filter(
        (criterion) => criterion.class === "inclusion" || criterion.class === "exclusion"
    ).length;
    if (eligibilityCount === 0) unresolvedIssues.push("No structured eligibility criteria extracted.");

    const coverage = eligibilityCount > 0 ? 1 : 0.4;
    const payload: CohortIntentPayload = {
        protocolId: input.protocolId,
        title: (input.protocolTitle || "Untitled protocol").trim(),
        summary: (input.description || "").trim(),
        population: input.pico?.population?.trim() || undefined,
        intervention: input.pico?.intervention?.trim() || undefined,
        comparator: input.pico?.comparator?.trim() || undefined,
        outcome: input.pico?.outcome?.trim() || undefined,
        criteria: sanitizedCriteria,
        assumptions,
        unresolvedIssues,
        provenance: {
            extractionMethod: input.extractionMethod || "unknown",
            sourceFileName: input.sourceFileName?.trim() || undefined,
            sourcePreview: sourcePreviewWindow.slice(0, 8000) || undefined,
            generatedAt: now,
        },
        confidence: {
            overall: Math.min(0.95, Math.max(0.5, coverage * 0.9)),
            criteriaCoverage: coverage,
        },
        sectionClassification: input.sectionClassification,
    };

    return cohortIntentPayloadSchema.parse(payload);
}

export async function ensureCohortIntentTables() {
    if (!bootstrapPromise) {
        bootstrapPromise = (async () => {
            const db = await getDb();
            await ensureCohortLibraryTables();
            await db.execute(
                `CREATE TABLE IF NOT EXISTS cohort_intent_artifacts (
                    id TEXT PRIMARY KEY,
                    workspace_id TEXT NOT NULL,
                    protocol_id TEXT NOT NULL,
                    title TEXT NOT NULL,
                    payload_json TEXT NOT NULL,
                    payload_hash TEXT NOT NULL,
                    status TEXT NOT NULL,
                    verification_state TEXT NOT NULL DEFAULT 'verification_pending',
                    verified_by TEXT,
                    verified_at TEXT,
                    version INTEGER NOT NULL DEFAULT 1,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL,
                    UNIQUE(workspace_id, protocol_id)
                )`
            );

            await ensureColumnExists("cohort_intent_artifacts", "verification_state", "TEXT NOT NULL DEFAULT 'verification_pending'");
            await ensureColumnExists("cohort_intent_artifacts", "verified_by", "TEXT");
            await ensureColumnExists("cohort_intent_artifacts", "verified_at", "TEXT");
        })().catch((error) => {
            bootstrapPromise = null;
            throw error;
        });
    }

    await bootstrapPromise;
    await migrateLegacyCohortLibraryEntries();
}

export async function upsertCohortIntentArtifact(input: {
    workspaceId: string;
    protocolId: string;
    title: string;
    payload: CohortIntentPayload;
}) {
    await ensureCohortIntentTables();
    const db = await getDb();

    const now = new Date().toISOString();
    const id = `cohort-intent-${randomUUID()}`;
    const serialized = JSON.stringify(input.payload);
    const hash = payloadHash(input.payload);

    await db.execute(
        `INSERT INTO cohort_intent_artifacts (
            id, workspace_id, protocol_id, title, payload_json, payload_hash, status, verification_state, verified_by, verified_at, version, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(workspace_id, protocol_id) DO UPDATE SET
            title = excluded.title,
            payload_json = excluded.payload_json,
            payload_hash = excluded.payload_hash,
            status = excluded.status,
            verification_state = excluded.verification_state,
            verified_by = excluded.verified_by,
            verified_at = excluded.verified_at,
            version = cohort_intent_artifacts.version + 1,
            updated_at = excluded.updated_at`,
        [
            id,
            input.workspaceId,
            input.protocolId,
            input.title,
            serialized,
            hash,
            "active",
            "verification_pending",
            null,
            null,
            1,
            now,
            now,
        ]
    );

    const persisted = await db.query(
        `SELECT id, version, updated_at
         FROM cohort_intent_artifacts
         WHERE workspace_id = ? AND protocol_id = ?
         LIMIT 1`,
        [input.workspaceId, input.protocolId]
    );
    const row = persisted[0] as { id: string; version: number; updated_at: string } | undefined;
    if (!row) {
        throw new Error("Failed to persist cohort intent artifact");
    }

    return {
        id: row.id,
        version: row.version,
        updatedAt: row.updated_at,
    };
}

export async function getCohortIntentArtifact(input: {
    workspaceId: string;
    protocolId: string;
}) {
    await ensureCohortIntentTables();
    const db = await getDb();
    const rows = await db.query(
        `SELECT id, protocol_id, title, payload_json, version, created_at, updated_at, status, verification_state, verified_by, verified_at
         FROM cohort_intent_artifacts
         WHERE workspace_id = ? AND protocol_id = ?
         LIMIT 1`,
        [input.workspaceId, input.protocolId]
    );

    const row = rows[0] as
        | {
            id: string;
            protocol_id: string;
            title: string;
            payload_json: string;
            version: number;
            created_at: string;
            updated_at: string;
            status: string;
            verification_state: string | null;
            verified_by: string | null;
            verified_at: string | null;
        }
        | undefined;

    if (!row) return null;

    return {
        id: row.id,
        protocolId: row.protocol_id,
        title: row.title,
        payload: cohortIntentPayloadSchema.parse(JSON.parse(row.payload_json)),
        version: row.version,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        status: row.status,
        verificationState: row.verification_state || "verification_pending",
        verifiedBy: row.verified_by || null,
        verifiedAt: row.verified_at || null,
    };
}

export async function listCohortIntentArtifacts(input: {
    workspaceId: string;
    limit?: number;
}) {
    await ensureCohortIntentTables();
    const db = await getDb();
    const limit = Math.max(1, Math.min(input.limit || 20, 100));
    const rows = await db.query(
        `SELECT id, protocol_id, title, payload_json, version, created_at, updated_at, status, verification_state, verified_by, verified_at
         FROM cohort_intent_artifacts
         WHERE workspace_id = ?
         ORDER BY updated_at DESC
         LIMIT ?`,
        [input.workspaceId, limit]
    );

    return rows.map((row: any) => ({
        id: row.id,
        protocolId: row.protocol_id,
        title: row.title,
        payload: cohortIntentPayloadSchema.parse(JSON.parse(row.payload_json)),
        version: row.version,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        status: row.status,
        verificationState: row.verification_state || "verification_pending",
        verifiedBy: row.verified_by || null,
        verifiedAt: row.verified_at || null,
    }));
}

export async function cleanupStaleCohortIntentArtifacts(input: {
    workspaceId: string;
    olderThanDays?: number;
    dryRun?: boolean;
}) {
    await ensureCohortIntentTables();
    const db = await getDb();

    const olderThanDays = Math.max(1, Math.min(input.olderThanDays || 14, 3650));
    const cutoffDate = new Date(Date.now() - olderThanDays * 24 * 60 * 60 * 1000).toISOString();

    const countRows = await db.query(
        `SELECT COUNT(1) AS total
         FROM cohort_intent_artifacts
         WHERE workspace_id = ?
           AND COALESCE(status, '') != 'saved'
           AND COALESCE(verification_state, '') != 'saved'
           AND (updated_at IS NULL OR updated_at < ?)`,
        [input.workspaceId, cutoffDate]
    );

    const staleCount = Number((countRows[0] as { total?: number } | undefined)?.total || 0);

    if (input.dryRun) {
        return {
            deletedCount: 0,
            staleCount,
            olderThanDays,
            dryRun: true,
            cutoffDate,
        };
    }

    if (staleCount > 0) {
        await db.execute(
            `DELETE FROM cohort_intent_artifacts
             WHERE workspace_id = ?
               AND COALESCE(status, '') != 'saved'
               AND COALESCE(verification_state, '') != 'saved'
               AND (updated_at IS NULL OR updated_at < ?)`,
            [input.workspaceId, cutoffDate]
        );
    }

    return {
        deletedCount: staleCount,
        staleCount,
        olderThanDays,
        dryRun: false,
        cutoffDate,
    };
}

export async function finalizeCohortIntentArtifact(input: {
    workspaceId: string;
    protocolId: string;
    verifiedBy: string;
    mappingReviews?: Array<{
        term: string;
        decision: "approved" | "rejected";
    }>;
    /**
     * Optional user-edited criteria captured at the "Confirm Criteria" step in the
     * cohort intake UI. When present and non-empty, these REPLACE the extractor's
     * original criteria on the artifact before it is locked. Without this, a user's
     * edits in the review panel are silently discarded at save time.
     */
    editedCriteria?: Array<{
        label: string;
        class: "inclusion" | "exclusion";
    }>;
}) {
    const artifact = await getCohortIntentArtifact({
        workspaceId: input.workspaceId,
        protocolId: input.protocolId,
    });

    if (!artifact) {
        return {
            ok: false as const,
            reason: "not_found" as const,
            message: "Cohort intent artifact not found for protocol.",
        };
    }

    const editedSource = (input.editedCriteria || [])
        .map((entry) => ({
            label: typeof entry?.label === "string" ? entry.label.trim() : "",
            class: entry?.class === "exclusion" ? "exclusion" : "inclusion",
        }))
        .filter((entry) => entry.label.length > 0);

    const criteriaSource: Array<z.infer<typeof cohortIntentCriterionSchema>> =
        editedSource.length > 0
            ? editedSource.map((entry, idx) => ({
                  id: `criterion-${idx + 1}`,
                  label: entry.label,
                  class: entry.class as z.infer<typeof criterionClassSchema>,
                  // Human-confirmed text at the review step.
                  confidence: 1,
              }))
            : (artifact.payload.criteria || []);

    const cleanedCriteria = sanitizeIntentCriteria(criteriaSource);
    const cleanedEligibilityCount = cleanedCriteria.filter(
        (criterion) => criterion.class === "inclusion" || criterion.class === "exclusion"
    ).length;

    if (artifact.status === "saved" && artifact.verificationState === "saved") {
        return {
            ok: true as const,
            saved: true as const,
            idempotent: true as const,
            artifact,
        };
    }

    if (cleanedEligibilityCount === 0) {
        return {
            ok: false as const,
            reason: "missing_criteria" as const,
            message: "Finalize requires at least one extracted cohort criterion.",
        };
    }

    if ((artifact.payload.unresolvedIssues || []).length > 0) {
        return {
            ok: false as const,
            reason: "unresolved_issues" as const,
            message: "Resolve extraction unresolved issues before finalizing.",
        };
    }

    await ensureCohortIntentTables();
    const db = await getDb();
    const now = new Date().toISOString();
    const mappingReviews = (input.mappingReviews || []).filter(
        (entry) => entry && entry.term.trim().length > 0
    );
    const finalizedPayload: CohortIntentPayload = cohortIntentPayloadSchema.parse({
        ...artifact.payload,
        criteria: cleanedCriteria,
        ...(mappingReviews.length > 0
            ? {
                mappingReview: {
                    reviewedAt: now,
                    decisions: mappingReviews,
                },
            }
            : {}),
    });
    const serializedPayload = JSON.stringify(finalizedPayload);
    const finalizedPayloadHash = payloadHash(finalizedPayload);

    await db.execute(
        `UPDATE cohort_intent_artifacts
         SET payload_json = ?, payload_hash = ?, status = ?, verification_state = ?, verified_by = ?, verified_at = ?, updated_at = ?
         WHERE workspace_id = ? AND protocol_id = ?`,
        [
            serializedPayload,
            finalizedPayloadHash,
            "saved",
            "saved",
            input.verifiedBy,
            now,
            now,
            input.workspaceId,
            input.protocolId,
        ]
    );

    const updated = await getCohortIntentArtifact({
        workspaceId: input.workspaceId,
        protocolId: input.protocolId,
    });

    if (!updated) {
        return {
            ok: false as const,
            reason: "not_found" as const,
            message: "Cohort intent artifact not found after finalize.",
        };
    }

    return {
        ok: true as const,
        saved: true as const,
        idempotent: false as const,
        artifact: updated,
    };
}

export async function repairCohortIntentArtifactCriteriaFromSourcePreview(input: {
    workspaceId: string;
    protocolId: string;
}) {
    const artifact = await getCohortIntentArtifact(input);
    if (!artifact) {
        return {
            ok: false as const,
            reason: "not_found" as const,
        };
    }

    const regenerated = buildCohortIntentPayload({
        protocolId: artifact.protocolId,
        protocolTitle: artifact.title,
        description: artifact.payload.summary,
        pico: {
            population: artifact.payload.population,
            intervention: artifact.payload.intervention,
            comparator: artifact.payload.comparator,
            outcome: artifact.payload.outcome,
        },
        tasks: [],
        extractionMethod: artifact.payload.provenance?.extractionMethod,
        sourceFileName: artifact.payload.provenance?.sourceFileName,
        sourcePreview: artifact.payload.provenance?.sourcePreview,
    });

    const eligibilityCount = regenerated.criteria.filter(
        (criterion) => criterion.class === "inclusion" || criterion.class === "exclusion"
    ).length;

    const fallbackFromMappingReviews = ((artifact.payload.mappingReview?.decisions || []) as Array<{ term?: string }> )
        .map((entry, idx) => {
            const term = (entry.term || "").trim();
            if (!term) return null;
            return {
                id: `criterion-mapping-${idx + 1}`,
                label: term,
                source: "mapping_review",
                class: inferEligibilityClass(term),
                confidence: 0.7,
            } as z.infer<typeof cohortIntentCriterionSchema>;
        })
        .filter((entry): entry is z.infer<typeof cohortIntentCriterionSchema> => Boolean(entry));

    const repairedCriteria = eligibilityCount > 0
        ? regenerated.criteria
        : sanitizeIntentCriteria(fallbackFromMappingReviews);

    const repairedEligibilityCount = repairedCriteria.filter(
        (criterion) => criterion.class === "inclusion" || criterion.class === "exclusion"
    ).length;
    const repairedUnresolvedIssues = repairedEligibilityCount > 0
        ? []
        : ["No structured eligibility criteria extracted."];

    const mergedPayload: CohortIntentPayload = cohortIntentPayloadSchema.parse({
        ...artifact.payload,
        criteria: repairedCriteria,
        unresolvedIssues: repairedUnresolvedIssues,
        confidence: {
            overall: repairedEligibilityCount > 0 ? Math.max(artifact.payload.confidence.overall, 0.7) : regenerated.confidence.overall,
            criteriaCoverage: repairedEligibilityCount > 0 ? 1 : regenerated.confidence.criteriaCoverage,
        },
        provenance: {
            ...artifact.payload.provenance,
            generatedAt: new Date().toISOString(),
        },
    });

    await ensureCohortIntentTables();
    const db = await getDb();
    const now = new Date().toISOString();
    const serializedPayload = JSON.stringify(mergedPayload);
    const mergedPayloadHash = payloadHash(mergedPayload);

    await db.execute(
        `UPDATE cohort_intent_artifacts
         SET payload_json = ?, payload_hash = ?, version = version + 1, updated_at = ?
         WHERE workspace_id = ? AND protocol_id = ?`,
        [serializedPayload, mergedPayloadHash, now, input.workspaceId, input.protocolId]
    );

    const updatedArtifact = await getCohortIntentArtifact(input);
    if (!updatedArtifact) {
        return {
            ok: false as const,
            reason: "not_found" as const,
        };
    }

    return {
        ok: true as const,
        artifact: updatedArtifact,
    };
}

export async function createCohortDefinitionDraft(input: CreateCohortDefinitionDraftInput) {
    const parsed = createCohortDefinitionDraftSchema.parse(input);
    await ensureCohortIntentTables();

    const now = new Date().toISOString();
    const definitionId = `cohort-def-${randomUUID()}`;
    const versionId = `cohort-def-ver-${randomUUID()}`;
    const stableKey = `${toStableKey(parsed.name)}-${randomUUID().slice(0, 8)}`;
    const inclusion = parsed.criteria.filter((entry) => entry.class === "inclusion");
    const exclusion = parsed.criteria.filter((entry) => entry.class === "exclusion");
    const logicSnapshot = {
        source: "manual_builder",
        category: parsed.category,
        inclusion,
        exclusion,
        manualExclusions: parsed.manualExclusions,
    };

    await withDbTransaction(async (db) => {
        await db.execute(
            `INSERT INTO cohort_definitions (
                id, stable_key, legacy_source_entry_id, workspace_id, name, clinical_domain, phenotype_type, status,
                owner_team, intended_use, summary, current_version_id, created_by, created_at, updated_by, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                definitionId,
                stableKey,
                null,
                parsed.workspaceId,
                parsed.name,
                parsed.category,
                "rule_based",
                "draft",
                null,
                "target",
                parsed.description || "",
                null,
                parsed.createdBy,
                now,
                parsed.createdBy,
                now,
            ]
        );

        await db.execute(
            `INSERT INTO cohort_definition_versions (
                id, cohort_definition_id, version_no, version_label, lifecycle_state, rationale,
                logic_expression_type, logic_snapshot_json, attrition_notes, created_by, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                versionId,
                definitionId,
                1,
                "v1",
                "draft",
                "Created via Cohort Builder workflow",
                "mixed",
                JSON.stringify(logicSnapshot),
                null,
                parsed.createdBy,
                now,
            ]
        );

        await db.execute(`UPDATE cohort_definitions SET current_version_id = ? WHERE id = ?`, [versionId, definitionId]);

        if (inclusion.length > 0) {
            const ruleId = `cohort-rule-${randomUUID()}`;
            await db.execute(
                `INSERT INTO cohort_inclusion_rules (
                    id, cohort_definition_version_id, rule_name, rule_description, rule_order, criteria_group_operator,
                    is_required, attrition_tracking_enabled
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    ruleId,
                    versionId,
                    "Inclusion Criteria",
                    "Manual inclusion criteria from cohort builder",
                    1,
                    "all",
                    1,
                    1,
                ]
            );

            for (let i = 0; i < inclusion.length; i += 1) {
                const criterion = inclusion[i];
                await db.execute(
                    `INSERT INTO cohort_rule_criteria (
                        id, inclusion_rule_id, criterion_order, criterion_domain, concept_set_version_id,
                        occurrence_operator, occurrence_count_min, occurrence_count_max, value_constraints_json,
                        criteria_attributes_json
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        `cohort-criterion-${randomUUID()}`,
                        ruleId,
                        i + 1,
                        criterion.domain,
                        null,
                        "at_least",
                        1,
                        null,
                        JSON.stringify({ operator: criterion.operator, value: criterion.value }),
                        JSON.stringify({ label: criterion.label, class: criterion.class }),
                    ]
                );
            }
        }

        if (exclusion.length > 0) {
            const ruleId = `cohort-rule-${randomUUID()}`;
            await db.execute(
                `INSERT INTO cohort_inclusion_rules (
                    id, cohort_definition_version_id, rule_name, rule_description, rule_order, criteria_group_operator,
                    is_required, attrition_tracking_enabled
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    ruleId,
                    versionId,
                    "Exclusion Criteria",
                    "Manual exclusion criteria from cohort builder",
                    2,
                    "any",
                    0,
                    1,
                ]
            );

            for (let i = 0; i < exclusion.length; i += 1) {
                const criterion = exclusion[i];
                await db.execute(
                    `INSERT INTO cohort_rule_criteria (
                        id, inclusion_rule_id, criterion_order, criterion_domain, concept_set_version_id,
                        occurrence_operator, occurrence_count_min, occurrence_count_max, value_constraints_json,
                        criteria_attributes_json
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        `cohort-criterion-${randomUUID()}`,
                        ruleId,
                        i + 1,
                        criterion.domain,
                        null,
                        "at_least",
                        1,
                        null,
                        JSON.stringify({ operator: criterion.operator, value: criterion.value }),
                        JSON.stringify({ label: criterion.label, class: criterion.class }),
                    ]
                );
            }
        }

        const normalizedTags = Array.from(new Set(parsed.tags.map((tag) => tag.trim()).filter(Boolean))).slice(0, 12);
        for (const tag of normalizedTags) {
            await db.execute(
                `INSERT INTO cohort_definition_tags (id, cohort_definition_id, tag) VALUES (?, ?, ?)`,
                [`cohort-tag-${randomUUID()}`, definitionId, tag]
            );
        }
    });

    const normalizedTags = Array.from(new Set(parsed.tags.map((tag) => tag.trim()).filter(Boolean))).slice(0, 12);

    return {
        id: definitionId,
        versionId,
        name: parsed.name,
        category: parsed.category,
        status: "draft" as const,
        criteriaCount: parsed.criteria.length,
        createdAt: now,
        updatedAt: now,
        tags: normalizedTags,
    };
}

export async function listCohortDefinitions(input: { workspaceId: string; limit?: number }) {
    await ensureCohortIntentTables();
    const db = await getDb();
    const limit = Math.max(1, Math.min(input.limit || 20, 100));

    const rows = await db.query(
        `SELECT
            d.id,
            d.stable_key,
            d.name,
            d.clinical_domain,
            d.status,
            d.intended_use,
            d.summary,
            d.created_at,
            d.updated_at,
            d.current_version_id,
            (
              SELECT COUNT(1)
              FROM cohort_rule_criteria rc
              JOIN cohort_inclusion_rules ir ON ir.id = rc.inclusion_rule_id
              WHERE ir.cohort_definition_version_id = d.current_version_id
            ) AS criteria_count
         FROM cohort_definitions d
         WHERE d.workspace_id = ?
         ORDER BY d.updated_at DESC
         LIMIT ?`,
        [input.workspaceId, limit]
    );

    const ids = (rows as Array<any>).map((row) => row.id);
    const tagsByDefinitionId = new Map<string, string[]>();
    if (ids.length > 0) {
        const placeholders = ids.map(() => "?").join(", ");
        const tagRows = await db.query(
            `SELECT cohort_definition_id, tag
             FROM cohort_definition_tags
             WHERE cohort_definition_id IN (${placeholders})`,
            ids
        );
        for (const row of tagRows as Array<any>) {
            const list = tagsByDefinitionId.get(row.cohort_definition_id) || [];
            list.push(row.tag);
            tagsByDefinitionId.set(row.cohort_definition_id, list);
        }
    }

    return (rows as Array<any>).map((row) => ({
        id: row.id,
        stableKey: row.stable_key,
        routeId:
            typeof row.intended_use === "string" && row.intended_use.startsWith("seed:")
                ? row.intended_use.slice("seed:".length)
                : row.id,
        name: row.name,
        category: row.clinical_domain || "General",
        status: row.status || "draft",
        summary: row.summary || "",
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        criteriaCount: Number(row.criteria_count || 0),
        tags: tagsByDefinitionId.get(row.id) || [],
    }));
}
