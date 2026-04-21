import { db } from "../lib/db";

async function check() {
    try {
        const results = await db.query("SELECT name FROM sqlite_master WHERE type='table'");
        console.log("Tables on Turso:", results.map((r: any) => r.name).join(', '));
    } catch (e) {
        console.error("Error checking Turso:", e);
    }
}

check().catch(console.error);
