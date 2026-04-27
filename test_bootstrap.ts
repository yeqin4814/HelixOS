import { db, ensureResearchSchema } from "./packages/core/db/src";

async function main() {
    console.log("Running bootstrap locally...");
    await ensureResearchSchema(db);
    
    console.log("\nListing tables:");
    const tables = await db.query("SELECT name FROM sqlite_master WHERE type='table'");
    console.log(JSON.stringify(tables, null, 2));

    const tableNames = (tables as any[]).map(t => t.name);
    
    const requiredTables = [
        'research_notebooks',
        'saved_searches',
        'user',
        'session',
        'account',
        'verification'
    ];

    console.log("\nValidation:");
    for (const table of requiredTables) {
        if (tableNames.includes(table)) {
            console.log(`✅ Table '${table}' exists`);
        } else {
            console.error(`❌ Table '${table}' MISSING`);
        }
    }
}

main().catch(console.error);
