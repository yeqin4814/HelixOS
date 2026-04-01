"use server"

import { LocalDB } from "@/lib/db/local";
import fs from "fs";
import path from "path";

/**
 * Initialize the research notebook tables in the local SQLite database.
 * This should be called by the Research Notebook page or a setup script.
 */
export async function initializeResearchDB() {
    const db = new LocalDB();
    
    try {
        console.log("[DB] Initializing Research Notebook tables...");
        
        const migrationPath = path.join(process.cwd(), "lib/db/migrations/001_research_notebook.sql");
        const sql = fs.readFileSync(migrationPath, "utf8");
        
        // Split by statement (semicolon) - basic migration runner
        const statements = sql
            .split(";")
            .map(s => s.trim())
            .filter(s => s.length > 0);
            
        for (const statement of statements) {
            await db.execute(statement);
        }
        
        console.log("[DB] Research Notebook tables initialized successfully.");
        return { success: true };
    } catch (error: any) {
        console.error("[DB] Failed to initialize Research Notebook tables:", error);
        return { success: false, error: error.message || "Failed to initialize DB" };
    }
}
