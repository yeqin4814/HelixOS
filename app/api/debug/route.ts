import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
    const diagnostics = {
        env: {
            NODE_ENV: process.env.NODE_ENV,
            VERCEL: process.env.VERCEL,
            TURSO_DATABASE_URL: process.env.TURSO_DATABASE_URL ? "SET" : "MISSING",
            TURSO_AUTH_TOKEN: process.env.TURSO_AUTH_TOKEN ? "SET" : "MISSING",
            BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET ? "SET" : "MISSING",
            BETTER_AUTH_URL: process.env.BETTER_AUTH_URL ? "SET" : "MISSING",
        },
        database: "PENDING",
        error: null as string | null
    };

    try {
        const result = await db.query("SELECT 1 as ping");
        diagnostics.database = (result as any)[0]?.ping === 1 ? "CONNECTED" : "UNEXPECTED_RESULT";
    } catch (e: any) {
        diagnostics.database = "FAILED";
        diagnostics.error = e.message;
    }

    return NextResponse.json(diagnostics);
}
