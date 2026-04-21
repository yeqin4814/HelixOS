/**
 * Quick Turso Dev DB Connectivity Test
 * Tests read/write/delete on the remote Turso database.
 */
import { createClient } from "@libsql/client";

const TURSO_URL = "libsql://helixdbdev-yeqin4814.aws-us-east-1.turso.io";
const TURSO_TOKEN = "eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3NzEwOTc3MDMsImlkIjoiMzYwOGUzNGEtNTc2Ny00ZDgwLTgyNTQtNmNhZjNjNjU2OGVkIiwicmlkIjoiZDQyNWY5NTMtYTg3NC00ZDUxLWFhM2EtZjM3MDczM2ZiNzRmIn0.WBkXkXRnBmAq122prTZx2YcIb3U5B4Bp9889Rn_YNAKbbDzHri9Bk9DdK6_VMDQPlLw2B2x2w8-QU-g1ZBf8Dw";

async function testTurso() {
    console.log("=== Turso Dev DB Connectivity Test ===");
    console.log(`URL: ${TURSO_URL}`);

    const client = createClient({
        url: TURSO_URL,
        authToken: TURSO_TOKEN,
    });

    // 1. Test Connection — List Tables
    try {
        console.log("\n1. Listing tables...");
        const tables = await client.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name");
        console.log(`   ✅ Connected! Found ${tables.rows.length} table(s):`);
        tables.rows.forEach((row: any) => console.log(`      - ${row.name}`));
    } catch (e) {
        console.error("   ❌ Connection failed:", e instanceof Error ? e.message : e);
        process.exit(1);
    }

    // 2. Test Write
    const testId = `turso-test-${Date.now()}`;
    try {
        console.log("\n2. Testing write...");
        await client.execute({
            sql: "INSERT INTO access_requests (id, asset_id, asset_name, requester, status, reasoning, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)",
            args: [testId, "test-asset", "Turso Connectivity Test", "System", "DIAGNOSTIC", "[]", new Date().toISOString()]
        });
        console.log(`   ✅ Write succeeded (id: ${testId})`);
    } catch (e) {
        console.error("   ❌ Write failed:", e instanceof Error ? e.message : e);
    }

    // 3. Test Read
    try {
        console.log("\n3. Testing read...");
        const result = await client.execute({
            sql: "SELECT * FROM access_requests WHERE id = ?",
            args: [testId]
        });
        if (result.rows.length > 0) {
            console.log(`   ✅ Read succeeded — found ${result.rows.length} row(s)`);
        } else {
            console.log("   ⚠️ Read returned 0 rows (write may not have committed)");
        }
    } catch (e) {
        console.error("   ❌ Read failed:", e instanceof Error ? e.message : e);
    }

    // 4. Clean up
    try {
        console.log("\n4. Cleaning up test data...");
        await client.execute({
            sql: "DELETE FROM access_requests WHERE id = ?",
            args: [testId]
        });
        console.log("   ✅ Cleanup succeeded");
    } catch (e) {
        console.error("   ⚠️ Cleanup failed:", e instanceof Error ? e.message : e);
    }

    // 5. Count total rows
    try {
        console.log("\n5. Checking data volume...");
        const countResult = await client.execute("SELECT COUNT(*) as total FROM access_requests");
        console.log(`   📊 Total access_requests: ${countResult.rows[0]?.total ?? 0}`);
    } catch (e) {
        console.error("   ⚠️ Count failed:", e instanceof Error ? e.message : e);
    }

    console.log("\n=== Test Complete ===");
}

testTurso();
