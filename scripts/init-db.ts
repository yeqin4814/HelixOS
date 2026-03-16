import { db } from "../lib/db"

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

    } catch (error) {
        console.error("❌ Failed to initialize database:", error)
        process.exit(1)
    }
}

initDb()
