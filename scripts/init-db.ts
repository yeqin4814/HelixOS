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

        // Ensure clean state for integration tests
        await db.execute("DELETE FROM access_requests;")
        console.log("✅ access_requests table truncated.")

        // Optional: We could also create an 'issues' table here if we wanted to persist those too,
        // but for now we'll focus on the user request.

    } catch (error) {
        console.error("❌ Failed to initialize database:", error)
        process.exit(1)
    }
}

initDb()
