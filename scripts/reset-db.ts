import { db } from "../lib/db"

async function resetDb() {
    console.log("Resetting database...")
    try {
        await db.execute("DELETE FROM access_requests")
        console.log("✅ Database reset complete.")
    } catch (error) {
        console.error("❌ Failed to reset database:", error)
        process.exit(1)
    }
}

resetDb()
