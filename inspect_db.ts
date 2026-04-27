const { createClient } = require('@libsql/client');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '.env.local') });

const client = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function main() {
    console.log("Checking remote tables...");
    const tables = await client.execute("SELECT name FROM sqlite_master WHERE type='table'");
    console.log("Remote Tables:", tables.rows.map(r => r.name).join(", "));
    
    const required = ['user', 'session', 'saved_searches', 'research_notebooks'];
    console.log("\nStatus:");
    for (const t of required) {
        const exists = tables.rows.some(r => r.name === t);
        console.log(`${exists ? '✅' : '❌'} ${t}`);
    }
}

main().catch(console.error);
