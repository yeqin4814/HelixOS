import { createClient } from "@libsql/client";

async function main() {
    if (!process.env.TURSO_DATABASE_URL || !process.env.TURSO_AUTH_TOKEN) {
        throw new Error("Missing Turso env vars. Run with: export $(grep -v '^#' .env.local | xargs) && npx tsx scripts/query-turso.ts");
    }

    const client = createClient({
        url: process.env.TURSO_DATABASE_URL,
        authToken: process.env.TURSO_AUTH_TOKEN,
    });

    console.log("Querying Turso for access_requests...");
    const result = await client.execute("SELECT * FROM access_requests;");
    console.log("Found", result.rows.length, "rows.");
    console.log(JSON.stringify(result.rows, null, 2));
}

main().catch(console.error);
