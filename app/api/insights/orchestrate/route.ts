import { NextResponse } from "next/server";
import { InsightsOrchestrator } from "@/packages/core/agents/src/insights/insights-orchestrator";
import { requireRole } from "@/lib/api/route-security";

export async function POST(req: Request) {
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead", "medtech_user"]);
    if ("response" in authResult) return authResult.response;

    try {
        const { request } = await req.json();
        if (!request) {
            return NextResponse.json({ error: "Request prompt is required" }, { status: 400 });
        }

        const orchestrator = new InsightsOrchestrator(request);
        const result = await orchestrator.run();

        return NextResponse.json(result);
    } catch (error) {
        console.error("Insights orchestration failed:", error);
        return NextResponse.json({ error: error instanceof Error ? error.message : "Orchestration failed" }, { status: 500 });
    }
}
