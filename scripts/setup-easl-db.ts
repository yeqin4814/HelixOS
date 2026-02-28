/**
 * script/setup-easl-db.ts
 * 
 * Applies the Enterprise Agentic Semantic Layer (EASL) schema to the database.
 */

import { db } from "../lib/db"
import fs from "fs"
import path from "path"

const schemaFile = path.join(process.cwd(), "lib/agents/semantic/schema.sql")
const schemaSql = fs.readFileSync(schemaFile, "utf-8")

async function setupDB() {
    console.log("[EASL] Applying database schema for semantic layer...")

    // Split the SQL commands into individual statements to handle multi-line queries
    const statements = schemaSql
        .split(";")
        .map(s => s.trim())
        .filter(s => s.length > 0)

    for (const statement of statements) {
        try {
            await db.execute(statement)
            // console.log(`[EASL] Executed: ${statement.substring(0, 50)}...`)
        } catch (e) {
            console.error(`[EASL] Failed to execute statement: ${statement}`)
            console.error(e)
        }
    }

    console.log("[EASL] Database schema applied successfully.")
}

setupDB().catch(console.error)
