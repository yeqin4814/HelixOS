import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/api/route-security";

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    const authResult = await requireRole(request, ["admin"]);
    if ("response" in authResult) return authResult.response;

    const diagnostics = {
        env: {
            NODE_ENV: process.env.NODE_ENV,
            HAS_TURSO_URL: !!process.env.TURSO_DATABASE_URL,
            HAS_TURSO_TOKEN: !!process.env.TURSO_AUTH_TOKEN,
            HAS_OLLAMA_URL: !!process.env.OLLAMA_BASE_URL,
            OLLAMA_URL_VALUE: process.env.OLLAMA_BASE_URL ? "[configured]" : "[missing]",
        },
        db: {
            status: "unknown",
            error: null as string | null,
            can_query: false
        },
        llm: {
            status: "unknown",
            error: null as string | null
        }
    };

    // 1. Check DB connectivity (read-only)
    try {
        const rows = await db.query("SELECT 1 as health");
        diagnostics.db.status = rows.length > 0 ? "connected" : "no_rows";
        diagnostics.db.can_query = rows.length > 0;
    } catch (e) {
        diagnostics.db.status = "error";
        diagnostics.db.error = e instanceof Error ? e.message : "Unknown database error";
    }

    // 2. Check LLM Connectivity (Ping only)
    try {
        if (process.env.OLLAMA_BASE_URL) {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 5000); // 5s timeout
            const ollamaUrl = process.env.OLLAMA_BASE_URL.endsWith("/v1")
                ? process.env.OLLAMA_BASE_URL
                : `${process.env.OLLAMA_BASE_URL}/v1`;

            const res = await fetch(`${ollamaUrl}/models`, {
                method: 'GET',
                headers: { Authorization: "Bearer ollama" },
                signal: controller.signal
            });
            clearTimeout(timeout);
            diagnostics.llm.status = `reachable (${res.status})`;
        } else {
            diagnostics.llm.status = "skipped_no_url";
        }
    } catch (e) {
        diagnostics.llm.status = "unreachable";
        diagnostics.llm.error = e instanceof Error ? e.message : "Unknown LLM error";
    }

    return NextResponse.json(diagnostics);
}
