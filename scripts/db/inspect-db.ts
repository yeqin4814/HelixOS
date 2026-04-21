import { db } from "../lib/db"

async function inspectDb() {
    console.log("[INSPECTOR] Querying access_requests table...")
    try {
        const rows = await db.query("SELECT * FROM access_requests ORDER BY timestamp DESC LIMIT 5")
        console.log("[INSPECTOR] Recent Requests:", JSON.stringify(rows, null, 2))
    } catch (error) {
        console.error("[INSPECTOR] Query failed:", error)
    }
}

inspectDb()
