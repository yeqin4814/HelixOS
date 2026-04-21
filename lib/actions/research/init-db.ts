"use server"

import { db } from "@/lib/db";
import fs from "fs";
import path from "path";

/**
 * Initialize the research notebook tables in the local SQLite database.
 * This should be called by the Research Notebook page or a setup script.
 */
export async function initializeResearchDB() {
    // Use the shared database singleton
    
    try {
        console.log("[DB] Initializing Research Notebook tables with migrations...");
        
        const migrationsDir = path.join(process.cwd(), "lib/db/migrations");
        const files = fs.readdirSync(migrationsDir)
            .filter(f => f.endsWith(".sql"))
            .sort();
            
        for (const file of files) {
            console.log(`[DB] Applying migration: ${file}`);
            const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
            
            // Split by statement (semicolon) - basic migration runner
            // Filter out comments starting with --
            const statements = sql
                .split(";")
                .map(s => s.trim())
                .filter(s => s.length > 0 && !s.startsWith("--"));
                
            for (const statement of statements) {
                await db.execute(statement);
            }
        }
        
        console.log("[DB] All migrations applied successfully.");
        return { success: true };
    } catch (error: any) {
        console.error("[DB] Failed to initialize Research Notebook tables:", error);
        return { success: false, error: error.message || "Failed to initialize DB" };
    }
}
