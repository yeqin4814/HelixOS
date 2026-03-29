import { db } from "../lib/db";

async function inspect() {
    try {
        console.log("--- Protocols ---");
        const protocols = await db.query("SELECT * FROM protocols");
        console.log(protocols);
        
        console.log("--- Versions ---");
        const versions = await db.query("SELECT * FROM protocol_versions");
        console.log(versions);
        
        console.log("--- Artifacts ---");
        const artifacts = await db.query("SELECT * FROM protocol_artifacts");
        console.log(artifacts);
    } catch (error) {
        console.error("Inspection failed:", error);
    }
}

inspect().then(() => console.log("Done."));
