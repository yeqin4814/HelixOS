import { IDatabase } from "./types";
import { FOUNDATIONAL_CONTEXT_NODES, FOUNDATIONAL_GLOSSARY } from "./seed-data";


let isInitialized = false;
const tableCache = new Set<string>();
const BOOTSTRAP_MARKER_TABLES = ["research_notebooks", "safety_candidate_signals"] as const;

function hasBootstrapMarkerTables() {
    return BOOTSTRAP_MARKER_TABLES.every((tableName) => tableCache.has(tableName));
}

async function ensureWikiSectionV2Schema(db: IDatabase) {
    await db.execute(`
        CREATE TABLE IF NOT EXISTS schema_version (
            id INTEGER PRIMARY KEY DEFAULT 1,
            version INTEGER NOT NULL DEFAULT 1,
            updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        )
    `);
    await db.execute("INSERT OR IGNORE INTO schema_version (id, version) VALUES (1, 1)");

    const addColumns = [
        "ALTER TABLE research_wiki_sections ADD COLUMN verification_status TEXT DEFAULT 'PENDING'",
        "ALTER TABLE research_wiki_sections ADD COLUMN verification_history TEXT DEFAULT '[]'",
        "ALTER TABLE research_wiki_sections ADD COLUMN created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))"
    ];

    for (const sql of addColumns) {
        try {
            await db.execute(sql);
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            if (!message.includes('duplicate column name')) {
                throw error;
            }
        }
    }

    await db.execute("UPDATE research_wiki_sections SET created_at = updated_at WHERE created_at IS NULL");
    await db.execute(`
        CREATE TABLE IF NOT EXISTS wiki_embeddings (
            id TEXT PRIMARY KEY,
            notebook_id TEXT NOT NULL,
            section_id TEXT NOT NULL,
            embedding TEXT NOT NULL,
            model TEXT NOT NULL DEFAULT 'text-embedding-3-small',
            created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
            FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE,
            FOREIGN KEY (section_id) REFERENCES research_wiki_sections(id) ON DELETE CASCADE
        )
    `);
    await db.execute("UPDATE schema_version SET version = 2, updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) WHERE id = 1");

    await ensureLicenseLedgerSchema(db);
    await ensureDataCouncilDecisionTables(db);
}

/**
 * Portfolio Ledger migration (Data Council C1): extends `license_agreements`
 * with the Portfolio Auditor's schema fingerprint + utilization + cross-use
 * rights. Idempotent and runs on BOTH the fast path and fresh init (called
 * from `ensureWikiSectionV2Schema`, which executes on every bootstrap path) so
 * existing databases gain the columns without a full re-init. The base DDL in
 * `ensureFullSchema` already includes these columns for fresh databases; this
 * helper backfills pre-existing tables.
 */
async function ensureLicenseLedgerSchema(db: IDatabase) {
    const addColumns = [
        "ALTER TABLE license_agreements ADD COLUMN schema_fingerprint TEXT",
        "ALTER TABLE license_agreements ADD COLUMN utilization REAL DEFAULT 0",
        "ALTER TABLE license_agreements ADD COLUMN cross_use_rights TEXT",
    ];

    for (const sql of addColumns) {
        try {
            await db.execute(sql);
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            // Idempotent: ignore re-adds; also tolerate the table not yet existing
            // on partial/legacy databases (it is created in ensureFullSchema).
            if (!message.includes('duplicate column name') && !message.includes('no such table')) {
                throw error;
            }
        }
    }
}

/**
 * Data Council persistence tables (strategy dispositions + audit queue decisions
 * + pending acquisition requests). Idempotent and safe to run on every
 * bootstrap path so pre-existing environments gain these tables without a full
 * re-init.
 */
async function ensureDataCouncilDecisionTables(db: IDatabase) {
    const ddl = [
        `CREATE TABLE IF NOT EXISTS strategy_dispositions (
            need_key TEXT PRIMARY KEY,
            ta TEXT NOT NULL,
            use_case TEXT NOT NULL,
            action TEXT NOT NULL,
            rationale TEXT,
            decided_at TEXT NOT NULL,
            decided_by TEXT
        )`,
        `CREATE TABLE IF NOT EXISTS audit_request_decisions (
            request_id TEXT PRIMARY KEY,
            action TEXT NOT NULL,
            rationale TEXT,
            decided_at TEXT NOT NULL,
            decided_by TEXT
        )`,
        `CREATE TABLE IF NOT EXISTS data_acquisition_requests (
            id TEXT PRIMARY KEY,
            label TEXT NOT NULL,
            estimated_cost REAL NOT NULL,
            schema_fingerprint TEXT NOT NULL,
            requested_by TEXT,
            requested_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        )`,
    ];

    for (const sql of ddl) {
        await db.execute(sql);
    }
}

/**
 * Ensures all HelixOS tables exist and are up to date.
 * Optimized for production: 
 * 1. Uses a process-level flag to avoid redundant checks on warm starts.
 * 2. Batches DDL statements to minimize RTT (Round Trip Time) with remote DBs.
 */
export async function ensureFullSchema(db: IDatabase) {
    if (isInitialized) return;

    try {
        // Fast path only when both legacy research and safety bootstrap markers exist.
        if (hasBootstrapMarkerTables()) {
            await ensureWikiSectionV2Schema(db);
            isInitialized = true;
            return;
        }

        const existingTables = await db.query(
            `SELECT name FROM sqlite_master
             WHERE type='table' AND name IN ('research_notebooks', 'safety_candidate_signals')`
        ) as { name: string }[];
        existingTables.forEach(t => tableCache.add(t.name));

        if (hasBootstrapMarkerTables()) {
            await ensureWikiSectionV2Schema(db);
            isInitialized = true;
            return;
        }

        console.log("[DB] Initializing full HelixOS schema...");
        const start = Date.now();

        // Check if we are already initialized in the DB itself
        const check = await db.query(
            `SELECT name FROM sqlite_master
             WHERE type='table' AND name IN ('research_notebooks', 'safety_candidate_signals')`
        ) as { name: string }[];
        check.forEach(t => tableCache.add(t.name));

        if (hasBootstrapMarkerTables()) {
            console.log(`[DB] Schema already present (verified in ${Date.now() - start}ms)`);
            await ensureWikiSectionV2Schema(db);
            isInitialized = true;
            return;
        }

        // 1. Batch create all tables to save network round trips
        const tables = [
            // --- RESEARCH NOTEBOOK TABLES ---
            `CREATE TABLE IF NOT EXISTS research_notebooks (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                description TEXT,
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                native_metadata TEXT,
                intent_manifest TEXT
            )`,
            `CREATE TABLE IF NOT EXISTS research_findings (
                id TEXT PRIMARY KEY,
                notebook_id TEXT NOT NULL,
                title TEXT NOT NULL,
                type TEXT,
                source TEXT,
                year INTEGER,
                findings TEXT,
                entities TEXT,
                url TEXT,
                vault_type TEXT DEFAULT 'personal',
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS research_notes (
                id TEXT PRIMARY KEY,
                notebook_id TEXT NOT NULL,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                source_type TEXT NOT NULL,
                source_label TEXT,
                source_url TEXT,
                file_name TEXT,
                mime_type TEXT,
                native_metadata TEXT,
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS research_wiki_sections (
                id TEXT PRIMARY KEY,
                notebook_id TEXT NOT NULL,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                source_ids TEXT,
                agent_id TEXT,
                synthesis_type TEXT DEFAULT 'SUMMARY',
                confidence_score REAL DEFAULT 1.0,
                uncertainty_notes TEXT,
                reasoning TEXT,
                verification_status TEXT DEFAULT 'PENDING',
                verification_history TEXT DEFAULT '[]',
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS wiki_embeddings (
                id TEXT PRIMARY KEY,
                notebook_id TEXT NOT NULL,
                section_id TEXT NOT NULL,
                embedding TEXT NOT NULL,
                model TEXT NOT NULL DEFAULT 'text-embedding-3-small',
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE,
                FOREIGN KEY (section_id) REFERENCES research_wiki_sections(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS schema_version (
                id INTEGER PRIMARY KEY DEFAULT 1,
                version INTEGER NOT NULL DEFAULT 1,
                updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
            )`,
            `CREATE TABLE IF NOT EXISTS research_kg_edges (
                id TEXT PRIMARY KEY,
                notebook_id TEXT NOT NULL,
                from_id TEXT NOT NULL,
                to_id TEXT NOT NULL,
                role TEXT NOT NULL,
                confidence REAL DEFAULT 1.0,
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS research_ingestion_sources (
                id TEXT PRIMARY KEY,
                notebook_id TEXT NOT NULL,
                file_name TEXT NOT NULL,
                mime_type TEXT NOT NULL,
                source_type TEXT NOT NULL,
                char_count INTEGER,
                extraction_method TEXT,
                raw_text_hash TEXT,
                metadata TEXT,
                created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS research_ingestion_segments (
                id TEXT PRIMARY KEY,
                source_id TEXT NOT NULL,
                notebook_id TEXT NOT NULL,
                segment_index INTEGER NOT NULL,
                content TEXT NOT NULL,
                metadata TEXT,
                discovery_source TEXT,
                discovery_id TEXT,
                discovery_checksum TEXT,
                created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (source_id) REFERENCES research_ingestion_sources(id) ON DELETE CASCADE,
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS research_screening_decisions (
                id TEXT PRIMARY KEY,
                notebook_id TEXT NOT NULL,
                source_id TEXT NOT NULL,
                source_type TEXT NOT NULL,
                decision TEXT NOT NULL,
                relevance_score REAL NOT NULL,
                supporting_quote TEXT,
                explanation TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                UNIQUE(notebook_id, source_id),
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS research_screening_methods (
                notebook_id TEXT PRIMARY KEY,
                query TEXT NOT NULL DEFAULT 'Research notebook screening',
                generated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                included_count INTEGER NOT NULL DEFAULT 0,
                excluded_count INTEGER NOT NULL DEFAULT 0,
                needs_review_count INTEGER NOT NULL DEFAULT 0,
                included_source_ids TEXT NOT NULL DEFAULT '[]',
                narrative_summary TEXT NOT NULL DEFAULT '',
                last_rerun_at TEXT,
                last_rerun_source_ids TEXT NOT NULL DEFAULT '[]',
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )`,

            // --- AUTH TABLES ---
            `CREATE TABLE IF NOT EXISTS user (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                emailVerified BOOLEAN NOT NULL,
                image TEXT,
                createdAt DATETIME NOT NULL,
                updatedAt DATETIME NOT NULL,
                role TEXT,
                banned BOOLEAN,
                banReason TEXT,
                banExpires DATETIME
            )`,
            `CREATE TABLE IF NOT EXISTS session (
                id TEXT PRIMARY KEY,
                expiresAt DATETIME NOT NULL,
                token TEXT NOT NULL UNIQUE,
                createdAt DATETIME NOT NULL,
                updatedAt DATETIME NOT NULL,
                ipAddress TEXT,
                userAgent TEXT,
                userId TEXT NOT NULL REFERENCES user(id)
            )`,
            `CREATE TABLE IF NOT EXISTS account (
                id TEXT PRIMARY KEY,
                accountId TEXT NOT NULL,
                providerId TEXT NOT NULL,
                userId TEXT NOT NULL REFERENCES user(id),
                accessToken TEXT,
                refreshToken TEXT,
                idToken TEXT,
                accessTokenExpiresAt DATETIME,
                refreshTokenExpiresAt DATETIME,
                scope TEXT,
                password TEXT,
                createdAt DATETIME NOT NULL,
                updatedAt DATETIME NOT NULL
            )`,
            `CREATE TABLE IF NOT EXISTS verification (
                id TEXT PRIMARY KEY,
                identifier TEXT NOT NULL,
                value TEXT NOT NULL,
                expiresAt DATETIME NOT NULL,
                createdAt DATETIME,
                updatedAt DATETIME
            )`,

            // --- EASL (ENTERPRISE AGENTIC SEMANTIC LAYER) TABLES ---
            `CREATE TABLE IF NOT EXISTS context_nodes (
                id TEXT PRIMARY KEY,
                type TEXT NOT NULL,
                name TEXT NOT NULL,
                description TEXT,
                status TEXT NOT NULL,
                metadata TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            `CREATE TABLE IF NOT EXISTS workspace_guides (
                id TEXT PRIMARY KEY,
                topic TEXT NOT NULL,
                content TEXT NOT NULL,
                author TEXT,
                last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            `CREATE TABLE IF NOT EXISTS semantic_models (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                definition TEXT NOT NULL,
                ontology_standard TEXT,
                ontology_path TEXT,
                hdo_curie TEXT,
                status TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            `CREATE TABLE IF NOT EXISTS memory_fragments (
                id TEXT PRIMARY KEY,
                tier TEXT NOT NULL,
                session_id TEXT,
                agent_id TEXT NOT NULL,
                content TEXT NOT NULL,
                score REAL DEFAULT 1.0,
                fact_check_status TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            `CREATE TABLE IF NOT EXISTS easl_audit_logs (
                id TEXT PRIMARY KEY,
                requestor_id TEXT NOT NULL,
                action TEXT NOT NULL,
                decisions TEXT,
                timing INTEGER,
                audit_trail_hash TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            `CREATE TABLE IF NOT EXISTS entity_definitions (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                api_name TEXT NOT NULL UNIQUE,
                description TEXT,
                source_table TEXT NOT NULL,
                primary_key TEXT NOT NULL,
                status TEXT,
                owner TEXT,
                domain TEXT,
                quality_score REAL,
                tags TEXT,
                metadata TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            `CREATE TABLE IF NOT EXISTS field_definitions (
                id TEXT PRIMARY KEY,
                entity_id TEXT NOT NULL REFERENCES entity_definitions(id),
                name TEXT NOT NULL,
                api_name TEXT NOT NULL,
                data_type TEXT NOT NULL,
                is_pii BOOLEAN DEFAULT 0,
                nullable BOOLEAN DEFAULT 1,
                default_value TEXT,
                validation_rule TEXT,
                glossary_term_id TEXT,
                semantic_tag TEXT,
                description TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(entity_id, api_name)
            )`,
            `CREATE TABLE IF NOT EXISTS entity_relationships (
                id TEXT PRIMARY KEY,
                source_entity_id TEXT NOT NULL REFERENCES entity_definitions(id),
                target_entity_id TEXT NOT NULL REFERENCES entity_definitions(id),
                type TEXT,
                join_key TEXT NOT NULL,
                description TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            `CREATE TABLE IF NOT EXISTS metadata_versions (
                id TEXT PRIMARY KEY,
                target_id TEXT NOT NULL,
                target_type TEXT NOT NULL,
                change_type TEXT NOT NULL,
                changed_by TEXT NOT NULL,
                change_summary TEXT NOT NULL,
                previous_value TEXT,
                new_value TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            `CREATE TABLE IF NOT EXISTS business_glossary (
                id TEXT PRIMARY KEY,
                term TEXT NOT NULL,
                abbreviation TEXT,
                definition TEXT NOT NULL,
                domain TEXT,
                steward TEXT NOT NULL,
                synonyms TEXT,
                related_terms TEXT,
                status TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            `CREATE TABLE IF NOT EXISTS data_quality_rules (
                id TEXT PRIMARY KEY,
                entity_id TEXT NOT NULL REFERENCES entity_definitions(id),
                field_id TEXT REFERENCES field_definitions(id),
                dimension TEXT NOT NULL,
                rule_name TEXT NOT NULL,
                rule_expression TEXT NOT NULL,
                threshold REAL NOT NULL DEFAULT 90.0,
                current_score REAL,
                last_evaluated DATETIME,
                status TEXT DEFAULT 'ACTIVE',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            `CREATE TABLE IF NOT EXISTS classification_tags (
                id TEXT PRIMARY KEY,
                category TEXT NOT NULL,
                label TEXT NOT NULL,
                color TEXT,
                description TEXT,
                parent_id TEXT REFERENCES classification_tags(id),
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,

            // --- OPS & WORKFLOW TABLES ---
            `CREATE TABLE IF NOT EXISTS access_requests (
                id TEXT PRIMARY KEY,
                asset_id TEXT NOT NULL,
                asset_name TEXT NOT NULL,
                requester TEXT NOT NULL,
                status TEXT NOT NULL,
                justification TEXT,
                reasoning TEXT NOT NULL,
                timestamp TEXT NOT NULL,
                issue_id TEXT,
                risk_score INTEGER,
                approved_duration TEXT
            )`,
            `CREATE TABLE IF NOT EXISTS workflow_studies (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                status TEXT NOT NULL,
                phase TEXT,
                owner TEXT,
                population TEXT,
                element TEXT,
                stakeholder_mode TEXT,
                template_id TEXT,
                template_name TEXT,
                study_objective TEXT,
                research_question TEXT,
                hypothesis TEXT,
                detail_a TEXT,
                detail_b TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )`,
            `CREATE TABLE IF NOT EXISTS evidence_studies (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                description TEXT,
                origin TEXT NOT NULL,
                linked_protocol_id TEXT,
                status TEXT NOT NULL,
                stage TEXT NOT NULL,
                stage_status TEXT NOT NULL,
                owner TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                created_at TEXT NOT NULL,
                artifacts TEXT NOT NULL,
                gate_checks TEXT NOT NULL,
                provenance TEXT NOT NULL,
                pushback_eligible BOOLEAN DEFAULT 0,
                last_imported_at TEXT,
                last_pushed_at TEXT
            )`,
            `CREATE TABLE IF NOT EXISTS insight_results (
                id TEXT PRIMARY KEY,
                stencil_id TEXT NOT NULL,
                title TEXT NOT NULL,
                status TEXT NOT NULL,
                headline TEXT,
                summary TEXT,
                metrics TEXT,
                next_actions TEXT,
                params TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )`,
            `CREATE TABLE IF NOT EXISTS vendors (
                fqn TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                legal_name TEXT,
                procurement_contact TEXT,
                global_sla TEXT,
                billing_details TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )`,
            `CREATE TABLE IF NOT EXISTS license_agreements (
                id TEXT PRIMARY KEY,
                vendor_fqn TEXT NOT NULL,
                asset_fqn TEXT NOT NULL,
                license_status TEXT NOT NULL,
                license_type TEXT,
                renewal_date TEXT,
                cost_center TEXT,
                contract_ref TEXT,
                schema_fingerprint TEXT,
                utilization REAL DEFAULT 0,
                cross_use_rights TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (vendor_fqn) REFERENCES vendors(fqn)
            )`,
            `CREATE TABLE IF NOT EXISTS strategy_dispositions (
                need_key TEXT PRIMARY KEY,
                ta TEXT NOT NULL,
                use_case TEXT NOT NULL,
                action TEXT NOT NULL,
                rationale TEXT,
                decided_at TEXT NOT NULL,
                decided_by TEXT
            )`,
            `CREATE TABLE IF NOT EXISTS audit_request_decisions (
                request_id TEXT PRIMARY KEY,
                action TEXT NOT NULL,
                rationale TEXT,
                decided_at TEXT NOT NULL,
                decided_by TEXT
            )`,
            `CREATE TABLE IF NOT EXISTS data_acquisition_requests (
                id TEXT PRIMARY KEY,
                label TEXT NOT NULL,
                estimated_cost REAL NOT NULL,
                schema_fingerprint TEXT NOT NULL,
                requested_by TEXT,
                requested_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
            )`,
            `CREATE TABLE IF NOT EXISTS protocols (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                description TEXT,
                population TEXT,
                intervention TEXT,
                comparison TEXT,
                outcome TEXT,
                status TEXT NOT NULL,
                study_type TEXT,
                methodology TEXT,
                irb_review_level TEXT,
                quality_score INTEGER DEFAULT 0,
                refinement_count INTEGER DEFAULT 0,
                last_saved TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )`,
            `CREATE TABLE IF NOT EXISTS protocol_versions (
                id TEXT PRIMARY KEY,
                protocol_id TEXT NOT NULL,
                author_id TEXT NOT NULL,
                author_name TEXT NOT NULL,
                author_type TEXT NOT NULL,
                rationale TEXT,
                content_snapshot TEXT NOT NULL,
                timestamp TEXT NOT NULL,
                FOREIGN KEY (protocol_id) REFERENCES protocols(id)
            )`,
            `CREATE TABLE IF NOT EXISTS protocol_artifacts (
                id TEXT PRIMARY KEY,
                protocol_id TEXT NOT NULL,
                file_name TEXT NOT NULL,
                file_path TEXT NOT NULL,
                mime_type TEXT,
                file_size INTEGER,
                created_at TEXT NOT NULL,
                FOREIGN KEY (protocol_id) REFERENCES protocols(id)
            )`,
            // ========== SAFETY PHARMACOVIGILANCE TABLES ==========
            `CREATE TABLE IF NOT EXISTS safety_imports (
                id TEXT PRIMARY KEY,
                source_type TEXT NOT NULL,
                imported_by_user TEXT NOT NULL,
                imported_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                completed_at TEXT,
                total_records INTEGER DEFAULT 0,
                successful_records INTEGER DEFAULT 0,
                failed_records INTEGER DEFAULT 0,
                error_summary TEXT
            )`,
            `CREATE TABLE IF NOT EXISTS safety_source_versions (
                id TEXT PRIMARY KEY,
                import_id TEXT NOT NULL,
                source_type TEXT NOT NULL,
                source_version TEXT NOT NULL,
                record_count INTEGER DEFAULT 0,
                imported_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                completed_at TEXT NOT NULL,
                import_window_start TEXT,
                import_window_end TEXT,
                FOREIGN KEY (import_id) REFERENCES safety_imports(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS safety_monitored_products (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                active_ingredient TEXT,
                indication TEXT,
                status TEXT DEFAULT 'active',
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
            )`,
            `CREATE TABLE IF NOT EXISTS safety_monitored_events (
                id TEXT PRIMARY KEY,
                meddra_code TEXT,
                meddra_preferred_term TEXT NOT NULL,
                status TEXT DEFAULT 'active',
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
            )`,
            `CREATE TABLE IF NOT EXISTS safety_detection_rules (
                id TEXT PRIMARY KEY,
                product_id TEXT NOT NULL,
                event_id TEXT NOT NULL,
                minimum_faers_count INTEGER DEFAULT 1,
                minimum_literature_count INTEGER DEFAULT 0,
                confidence_threshold REAL DEFAULT 0.5,
                cadence TEXT DEFAULT 'manual',
                active BOOLEAN DEFAULT 1,
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (product_id) REFERENCES safety_monitored_products(id),
                FOREIGN KEY (event_id) REFERENCES safety_monitored_events(id)
            )`,
            `CREATE TABLE IF NOT EXISTS safety_candidate_signals (
                id TEXT PRIMARY KEY,
                source_version_id TEXT NOT NULL,
                product_id TEXT NOT NULL,
                event_id TEXT NOT NULL,
                state TEXT NOT NULL DEFAULT 'candidate',
                confidence REAL DEFAULT 0.0,
                faers_count INTEGER DEFAULT 0,
                literature_count INTEGER DEFAULT 0,
                notes TEXT,
                assigned_to_user TEXT,
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (source_version_id) REFERENCES safety_source_versions(id),
                FOREIGN KEY (product_id) REFERENCES safety_monitored_products(id),
                FOREIGN KEY (event_id) REFERENCES safety_monitored_events(id)
            )`,
            `CREATE TABLE IF NOT EXISTS safety_signal_transitions (
                id TEXT PRIMARY KEY,
                signal_id TEXT NOT NULL,
                from_state TEXT NOT NULL,
                to_state TEXT NOT NULL,
                actor TEXT NOT NULL,
                actor_role TEXT NOT NULL,
                rationale TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (signal_id) REFERENCES safety_candidate_signals(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS safety_literature_links (
                id TEXT PRIMARY KEY,
                signal_id TEXT NOT NULL,
                pmc_id TEXT,
                pubmed_id TEXT,
                title TEXT NOT NULL,
                authors TEXT,
                publication_date TEXT,
                relevance_score REAL,
                status TEXT DEFAULT 'pending',
                reviewed_by TEXT,
                reviewed_at TEXT,
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (signal_id) REFERENCES safety_candidate_signals(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS safety_audit_events (
                id TEXT PRIMARY KEY,
                event_type TEXT NOT NULL,
                signal_id TEXT,
                actor TEXT NOT NULL,
                actor_role TEXT NOT NULL,
                change_json TEXT NOT NULL,
                timestamp TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (signal_id) REFERENCES safety_candidate_signals(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS safety_export_artifacts (
                id TEXT PRIMARY KEY,
                signal_ids_json TEXT NOT NULL,
                export_format TEXT NOT NULL,
                exported_by TEXT NOT NULL,
                exported_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                file_name TEXT NOT NULL,
                storage_path TEXT NOT NULL
            )`,
        ];

        console.log(`[DB] Executing batch creation of ${tables.length} tables...`);
        await db.batch(tables.map(sql => ({ sql })));
        
        console.log(`[DB] Batch creation complete in ${Date.now() - start}ms`);

        // 2. Migration from singular to plural tables (if needed)
        try {
            const countRes = await db.query("SELECT COUNT(*) as count FROM research_notebooks");
            const count = (countRes[0] as any)?.count || 0;

            if (count === 0) {
                // Check if legacy table exists
                const legacyTables = await db.query("SELECT name FROM sqlite_master WHERE type='table' AND name='research_notebook'");
                if (legacyTables.length > 0) {
                    console.log("[DB] Migrating data from research_notebook to research_notebooks...");
                    await db.execute(`
                        INSERT INTO research_notebooks (id, name, description, created_at, updated_at, native_metadata)
                        SELECT id, name, description, 
                               COALESCE(createdAt, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')), 
                               COALESCE(updatedAt, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                               nativeMetadata
                        FROM research_notebook
                    `);
                    console.log("[DB] Migration complete.");
                }
            }
        } catch (migrationError) {
            console.warn("[DB] Migration check failed (continuing anyway):", migrationError);
        }

        try {
            const detectionRuleColumns = await db.query("PRAGMA table_info(safety_detection_rules)");
            const hasCadenceColumn = (detectionRuleColumns as any[]).some((column) => column.name === 'cadence');
            if (!hasCadenceColumn) {
                console.log('[DB] Adding cadence column to safety_detection_rules...');
                await db.execute("ALTER TABLE safety_detection_rules ADD COLUMN cadence TEXT DEFAULT 'manual'");
            }
        } catch (migrationError) {
            console.warn('[DB] Detection rule cadence migration failed (continuing anyway):', migrationError);
        }

        try {
            const sourceVersionColumns = await db.query("PRAGMA table_info(safety_source_versions)");
            const hasImportWindowStart = (sourceVersionColumns as any[]).some((column) => column.name === 'import_window_start');
            const hasImportWindowEnd = (sourceVersionColumns as any[]).some((column) => column.name === 'import_window_end');

            if (!hasImportWindowStart) {
                console.log('[DB] Adding import_window_start column to safety_source_versions...');
                await db.execute('ALTER TABLE safety_source_versions ADD COLUMN import_window_start TEXT');
            }

            if (!hasImportWindowEnd) {
                console.log('[DB] Adding import_window_end column to safety_source_versions...');
                await db.execute('ALTER TABLE safety_source_versions ADD COLUMN import_window_end TEXT');
            }
        } catch (migrationError) {
            console.warn('[DB] Safety source version import window migration failed (continuing anyway):', migrationError);
        }

        isInitialized = true;
        console.log(`[DB] Full initialization complete in ${Date.now() - start}ms`);

        // 3. Foundational Seeding (if empty)
        try {
            const nodeCheck = await db.query("SELECT id FROM context_nodes LIMIT 1");
            if (nodeCheck.length === 0) {
                console.log("[DB] No foundational data detected. Seeding...");
                
                const seedQueries = [
                    ...FOUNDATIONAL_CONTEXT_NODES.map(node => ({
                        sql: "INSERT INTO context_nodes (id, type, name, description, status, metadata) VALUES (?, ?, ?, ?, ?, ?)",
                        args: [node.id, node.type, node.name, node.description, node.status, node.metadata]
                    })),
                    ...FOUNDATIONAL_GLOSSARY.map(term => ({
                        sql: "INSERT INTO business_glossary (id, term, abbreviation, definition, domain, steward, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
                        args: [term.id, term.term, term.abbreviation, term.definition, term.domain, term.steward, term.status]
                    }))
                ];
                
                await db.batch(seedQueries);
                console.log(`[DB] Seeded ${seedQueries.length} foundational records.`);
            }
        } catch (seedError) {
            console.warn("[DB] Foundational seeding failed (continuing anyway):", seedError);
        }

        await db.execute("INSERT OR IGNORE INTO schema_version (id, version) VALUES (1, 1)");
        await ensureWikiSectionV2Schema(db);

    } catch (e) {
        console.error("[DB] Critical failure in schema initialization:", e);
        // Do NOT set isInitialized to true, so we retry on next request
        throw e;
    }
}

/**
 * Alias for ensureFullSchema for backward compatibility.
 */
export async function ensureResearchSchema(db: IDatabase) {
    return ensureFullSchema(db);
}
