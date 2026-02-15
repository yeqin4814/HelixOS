import { auth } from "../lib/auth";
// @ts-ignore
import { getAuthTables } from "better-auth/db";

async function main() {
    console.log("Extracting definitive schema...");
    const tables = getAuthTables(auth.options);
    console.log(JSON.stringify(tables, null, 2));
}

main().catch(console.error);
