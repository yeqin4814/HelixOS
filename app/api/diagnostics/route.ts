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

    // 2. Check LLM Connectivity & Performance
    try {
        if (process.env.OLLAMA_BASE_URL) {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout
            const ollamaUrl = (process.env.OLLAMA_BASE_URL || "https://clinivisa.com/v1").trim();
            const base = ollamaUrl.endsWith("/v1") ? ollamaUrl : `${ollamaUrl}/v1`;

            const startTime = Date.now();
            const res = await fetch(`${base}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': "Bearer ollama"
                },
                body: JSON.stringify({
                    model: 'qwen3.5:35b',
                    messages: [{ role: 'user', content: 'health_check' }],
                    max_tokens: 5,
                    stream: false
                }),
                signal: controller.signal
            });
            clearTimeout(timeout);

            const duration = Date.now() - startTime;
            diagnostics.llm.status = res.ok ? `Healthy (${duration}ms)` : `Error (${res.status})`;

            if (res.ok) {
                const modelRes = await fetch(`${base}/models`, {
                    headers: { 'Authorization': 'Bearer ollama' }
                });
                const modelData = await modelRes.json();
                (diagnostics.llm as any).availableModels = modelData.data?.length || 0;
            }
        } else {
            diagnostics.llm.status = "skipped_no_url";
        }
    } catch (e) {
        diagnostics.llm.status = "unreachable";
        diagnostics.llm.error = e instanceof Error ? e.message : "Unknown LLM error";
    }

    return NextResponse.json(diagnostics);
}
