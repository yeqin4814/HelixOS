import { auth } from "../lib/auth";

async function main() {
    console.log("Auth Database Config:", JSON.stringify(auth.options.database, (key, value) => {
        if (key === "db") return "[Database Instance]";
        return value;
    }, 2));

    // Attempt to access internal tables if possible
    try {
        // @ts-ignore
        const tables = auth.db.tables;
        console.log("Tables defined in auth.db:", Object.keys(tables));
        for (const [tableName, table] of Object.entries(tables)) {
            console.log(`\nTable: ${tableName}`);
            // @ts-ignore
            console.log("Fields:", Object.keys(table.fields));
        }
    } catch (e) {
        console.log("Could not access internal tables directly.");
    }
}

main().catch(console.error);
