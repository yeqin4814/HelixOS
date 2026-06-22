import { db } from "../../lib/db"

async function initDb() {
    console.log("Initializing database schema...")

    try {
        // Create Access Requests Table
        await db.execute(`
            CREATE TABLE IF NOT EXISTS access_requests (
                id TEXT PRIMARY KEY,
                asset_id TEXT NOT NULL,
                asset_name TEXT NOT NULL,
                requester TEXT NOT NULL,
                status TEXT NOT NULL,          -- PENDING, APPROVED, REJECTED, ESCALATED
                justification TEXT,            -- User's original input
                reasoning TEXT NOT NULL,       -- JSON stringified array of AI reasoning
                timestamp TEXT NOT NULL,
                issue_id TEXT,                 -- Optional link to an Issue/Ticket
                risk_score INTEGER,
                approved_duration TEXT
            )
        `)

        console.log("✅ access_requests table ready.")
        await db.execute("DELETE FROM access_requests;")

        // Create Workflow Studies Table (Evidence Center)
        await db.execute(`
            CREATE TABLE IF NOT EXISTS workflow_studies (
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
            )
        `)
        console.log("✅ workflow_studies table ready.")

        // Create Unified Evidence Studies Table
        await db.execute(`
            CREATE TABLE IF NOT EXISTS evidence_studies (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                description TEXT,
                origin TEXT NOT NULL,          -- wizard, protocol_engine_import
                linked_protocol_id TEXT,
                status TEXT NOT NULL,          -- draft, active, review, completed
                stage TEXT NOT NULL,           -- intake, feasibility, etc.
                stage_status TEXT NOT NULL,    -- not_started, in_progress, completed, blocked
                owner TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                created_at TEXT NOT NULL,
                artifacts TEXT NOT NULL,       -- JSON blob
                gate_checks TEXT NOT NULL,     -- JSON blob
                provenance TEXT NOT NULL,      -- JSON blob
                pushback_eligible BOOLEAN DEFAULT 0,
                last_imported_at TEXT,
                last_pushed_at TEXT
            )
        `)
        console.log("✅ evidence_studies table ready.")

        // Create Insight Results Table (Insights Center)
        await db.execute(`
            CREATE TABLE IF NOT EXISTS insight_results (
                id TEXT PRIMARY KEY,
                stencil_id TEXT NOT NULL,
                title TEXT NOT NULL,
                status TEXT NOT NULL,          -- active, review, completed
                headline TEXT,
                summary TEXT,
                metrics TEXT,                  -- JSON stringified array
                next_actions TEXT,             -- JSON stringified array
                params TEXT,                  -- JSON stringified used parameters
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        `)
        console.log("✅ insight_results table ready.")

        // Create Public Access Requests Table (Visitor Landing Page)
        await db.execute(`
            CREATE TABLE IF NOT EXISTS public_access_requests (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                timestamp TEXT NOT NULL,
                status TEXT NOT NULL          -- PENDING, PROCESSED
            )
        `)
        console.log("✅ public_access_requests table ready.")
        await db.execute("DELETE FROM public_access_requests;")

        // Create Vendors Table (Operational Metadata)
        await db.execute(`
            CREATE TABLE IF NOT EXISTS vendors (
                fqn TEXT PRIMARY KEY,          -- OpenMetadata Glossary Term FQN
                name TEXT NOT NULL,
                legal_name TEXT,
                procurement_contact TEXT,
                global_sla TEXT,               -- Could be JSON or Text
                billing_details TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        `)
        console.log("✅ vendors table ready.")

        // Create License Agreements Table (1:N Linking Vendors to Assets)
        await db.execute(`
            CREATE TABLE IF NOT EXISTS license_agreements (
                id TEXT PRIMARY KEY,
                vendor_fqn TEXT NOT NULL,      -- References vendors(fqn)
                asset_fqn TEXT NOT NULL,       -- OpenMetadata Asset FQN (Table/DataProduct)
                license_status TEXT NOT NULL,  -- ACTIVE, EXPIRED, PENDING
                license_type TEXT,             -- ENTERPRISE, PER_USER
                renewal_date TEXT,
                cost_center TEXT,
                contract_ref TEXT,
                schema_fingerprint TEXT,       -- JSON SchemaFingerprint (Portfolio Auditor, C1)
                utilization REAL DEFAULT 0,    -- 0..1 asset utilization
                cross_use_rights TEXT,         -- cross-functional | restricted | single-use
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (vendor_fqn) REFERENCES vendors(fqn)
            )
        `)
        console.log("✅ license_agreements table ready.")

        // Data Strategy Dispositions (Data Council)
        await db.execute(`
            CREATE TABLE IF NOT EXISTS strategy_dispositions (
                need_key TEXT PRIMARY KEY,
                ta TEXT NOT NULL,
                use_case TEXT NOT NULL,
                action TEXT NOT NULL,
                rationale TEXT,
                decided_at TEXT NOT NULL,
                decided_by TEXT
            )
        `)
        console.log("✅ strategy_dispositions table ready.")

        // Portfolio Auditor Decisions (Data Council)
        await db.execute(`
            CREATE TABLE IF NOT EXISTS audit_request_decisions (
                request_id TEXT PRIMARY KEY,
                action TEXT NOT NULL,
                rationale TEXT,
                decided_at TEXT NOT NULL,
                decided_by TEXT
            )
        `)
        console.log("✅ audit_request_decisions table ready.")

        // Pending Data Acquisition Requests (Data Council)
        await db.execute(`
            CREATE TABLE IF NOT EXISTS data_acquisition_requests (
                id TEXT PRIMARY KEY,
                label TEXT NOT NULL,
                estimated_cost REAL NOT NULL,
                schema_fingerprint TEXT NOT NULL,
                requested_by TEXT,
                requested_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
            )
        `)
        console.log("✅ data_acquisition_requests table ready.")

        // --- PROTOCOL ENGINE TABLES ---

        // Main Protocol Table
        await db.execute(`
            CREATE TABLE IF NOT EXISTS protocols (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                description TEXT,
                population TEXT,
                intervention TEXT,
                comparison TEXT,
                outcome TEXT,
                status TEXT NOT NULL,          -- draft, planning, researching, locked, etc.
                study_type TEXT,               -- interventional, observational, etc.
                methodology TEXT,              -- RCT, Cohort, etc.
                irb_review_level TEXT,         -- exempt, expedited, full_board
                quality_score INTEGER DEFAULT 0,
                refinement_count INTEGER DEFAULT 0,
                last_saved TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        `)
        console.log("✅ protocols table ready.")

        // Immutable Version History (Snapshots)
        await db.execute(`
            CREATE TABLE IF NOT EXISTS protocol_versions (
                id TEXT PRIMARY KEY,
                protocol_id TEXT NOT NULL,
                author_id TEXT NOT NULL,
                author_name TEXT NOT NULL,
                author_type TEXT NOT NULL,     -- human, agent
                rationale TEXT,
                content_snapshot TEXT NOT NULL, -- Full JSON state blob
                timestamp TEXT NOT NULL,
                FOREIGN KEY (protocol_id) REFERENCES protocols(id)
            )
        `)
        console.log("✅ protocol_versions table ready.")

        // Associated Documents & Evidence Artifacts
        await db.execute(`
            CREATE TABLE IF NOT EXISTS protocol_artifacts (
                id TEXT PRIMARY KEY,
                protocol_id TEXT NOT NULL,
                file_name TEXT NOT NULL,
                file_path TEXT NOT NULL,        -- Local filesystem or S3 key
                mime_type TEXT,
                file_size INTEGER,
                created_at TEXT NOT NULL,
                FOREIGN KEY (protocol_id) REFERENCES protocols(id)
            )
        `)
        console.log("✅ protocol_artifacts table ready.")

        // --- RESEARCH NOTEBOOK TABLES ---
        await db.execute(`
            CREATE TABLE IF NOT EXISTS research_notebooks (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                description TEXT,
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
            )
        `)
        console.log("✅ research_notebooks table ready.")

        await db.execute(`
            CREATE TABLE IF NOT EXISTS research_findings (
                id TEXT PRIMARY KEY,
                notebook_id TEXT NOT NULL,
                title TEXT NOT NULL,
                type TEXT,
                source TEXT,
                year INTEGER,
                findings TEXT,
                entities TEXT,
                url TEXT,
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )
        `)
        console.log("✅ research_findings table ready.")

        await db.execute(`
            CREATE TABLE IF NOT EXISTS research_notes (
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
            )
        `)
        console.log("✅ research_notes table ready.")

        await db.execute(`
            CREATE TABLE IF NOT EXISTS research_wiki_sections (
                id TEXT PRIMARY KEY,
                notebook_id TEXT NOT NULL,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                source_ids TEXT,
                agent_id TEXT,
                updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )
        `)
        console.log("✅ research_wiki_sections table ready.")

        // ------------------------------

    } catch (error) {
        console.error("❌ Failed to initialize database:", error)
        process.exit(1)
    }
}

initDb()
