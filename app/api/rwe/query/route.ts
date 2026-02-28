import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: Request) {
    try {
        const { sql } = await req.json();

        // Safety check (very basic)
        if (!sql.toLowerCase().startsWith('select')) {
            return NextResponse.json({ error: "Only SELECT queries allowed" }, { status: 403 });
        }

        // Execute against native DB (LibSQL/SQLite)
        const results = await db.query(sql);

        return NextResponse.json({ results });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "Query execution failed" }, { status: 500 });
    }
}
