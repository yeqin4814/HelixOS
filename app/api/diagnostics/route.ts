import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = 'force-dynamic';

export async function GET() {
    const diagnostics = {
        env: {
            NODE_ENV: process.env.NODE_ENV,
            HAS_TURSO_URL: !!process.env.TURSO_DATABASE_URL,
            HAS_TURSO_TOKEN: !!process.env.TURSO_AUTH_TOKEN,
            HAS_OLLAMA_URL: !!process.env.OLLAMA_BASE_URL,
            OLLAMA_URL_VALUE: process.env.OLLAMA_BASE_URL, // Safe to show partial if needed, but showing full for now to debug typo
        },
        db: {
            status: "unknown",
            error: null as string | null,
            can_write: false
        },
        llm: {
            status: "unknown",
            error: null as string | null
        }
    };

    // 1. Check DB Connection
    try {
        const testId = `diag-${Date.now()}`;
        // Try write
        await db.execute("INSERT INTO access_requests (id, asset_id, asset_name, requester, status, reasoning, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)",
            [testId, "diag-asset", "Diagnostic Test", "System", "DIAGNOSTIC", "[]", new Date().toISOString()]
        );
        // Try read
        const rows = await db.query("SELECT * FROM access_requests WHERE id = ?", [testId]);

        if (rows.length > 0) {
            diagnostics.db.status = "connected";
            diagnostics.db.can_write = true;

            // Clean up
            await db.execute("DELETE FROM access_requests WHERE id = ?", [testId]);
        } else {
            diagnostics.db.status = "write_failed_silent";
        }
    } catch (e) {
        diagnostics.db.status = "error";
        diagnostics.db.error = e instanceof Error ? e.message : "Unknown database error";
    }

    // 2. Check LLM Connectivity (Ping only)
    try {
        if (process.env.OLLAMA_BASE_URL) {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 5000); // 5s timeout

            // Just check if we can reach the URL (even 404 is better than connection refused)
            const res = await fetch(process.env.OLLAMA_BASE_URL, {
                method: 'GET',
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
