const { createClient } = require('@libsql/client');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '.env.local') });

const client = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function main() {
    console.log("Checking environment variables...");
    console.log("TURSO_DATABASE_URL:", process.env.TURSO_DATABASE_URL ? "✅" : "❌");
    console.log("TURSO_AUTH_TOKEN:", process.env.TURSO_AUTH_TOKEN ? "✅" : "❌");
    console.log("BETTER_AUTH_SECRET:", process.env.BETTER_AUTH_SECRET ? "✅" : "❌");
    console.log("BETTER_AUTH_URL:", process.env.BETTER_AUTH_URL ? "✅" : "❌");

    if (!process.env.TURSO_DATABASE_URL) {
        console.error("Missing TURSO_DATABASE_URL");
        return;
    }

    console.log("Checking remote tables...");
    const tables = await client.execute("SELECT name FROM sqlite_master WHERE type='table'");
    console.log("Remote Tables:", tables.rows.map((r: any) => r.name).join(", "));

    const criticalTables = ['user', 'session', 'saved_searches', 'research_notebooks', 'access_requests'];
    console.log("\nStatus:");
    for (const t of criticalTables) {
        const exists = tables.rows.some((r: any) => r.name === t);
        console.log(`${exists ? '✅' : '❌'} ${t}`);
    }

    console.log("\nResearch Notebooks Columns:");
    const columns = await client.execute("PRAGMA table_info(research_notebooks)");
    console.log(columns.rows.map((r: any) => `${r.name} (${r.type})${r.notnull ? ' NOT NULL' : ''}${r.dflt_value ? ' DEFAULT ' + r.dflt_value : ''}`).join("\n"));
}

main().catch(console.error);
