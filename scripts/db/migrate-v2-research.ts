import { db } from "../../lib/db";

/**
 * Migration V2: Research Notebook Expansion
 * 
 * Adds Knowledge Graph edges and hardens Wiki Section metadata.
 */
async function migrate() {
    console.log("🚀 Starting Research Migration V2...");

    try {
        // 1. Create Knowledge Graph Edges Table
        console.log("Creating research_kg_edges table...");
        await db.execute(`
            CREATE TABLE IF NOT EXISTS research_kg_edges (
                id TEXT PRIMARY KEY,
                notebook_id TEXT NOT NULL,
                from_id TEXT NOT NULL,
                to_id TEXT NOT NULL,
                role TEXT NOT NULL,
                confidence REAL DEFAULT 1.0,
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )
        `);
        console.log("✅ research_kg_edges table ready.");

        // 2. Add missing columns to research_wiki_sections
        console.log("Hardening research_wiki_sections schema...");
        
        const tables = await db.query("PRAGMA table_info(research_wiki_sections)") as any[];
        const columns = tables.map(t => t.name);

        if (!columns.includes('synthesis_type')) {
            await db.execute("ALTER TABLE research_wiki_sections ADD COLUMN synthesis_type TEXT DEFAULT 'SUMMARY'");
            console.log("   - Added synthesis_type");
        }
        if (!columns.includes('confidence_score')) {
            await db.execute("ALTER TABLE research_wiki_sections ADD COLUMN confidence_score REAL DEFAULT 1.0");
            console.log("   - Added confidence_score");
        }
        if (!columns.includes('uncertainty_notes')) {
            await db.execute("ALTER TABLE research_wiki_sections ADD COLUMN uncertainty_notes TEXT");
            console.log("   - Added uncertainty_notes");
        }

        console.log("✅ Migration V2 Complete.");
    } catch (error) {
        console.error("❌ Migration failed:", error);
        process.exit(1);
    }
}

migrate();
