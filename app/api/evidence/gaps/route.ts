import { NextResponse } from "next/server";
import { gapAnalysisTool } from "@/packages/core/agents/src/evidence-agents";
import { requireRole } from "@/lib/api/route-security";

export async function POST(req: Request) {
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const { studyObjective, targetPopulation } = await req.json();

        if (!gapAnalysisTool.execute) {
            throw new Error("Gap analysis tool execution function not found");
        }

        const result = await gapAnalysisTool.execute({
            studyObjective,
            targetPopulation
        }, { toolCallId: "id", messages: [] } as any) as any;

        return NextResponse.json({ gaps: result.gaps });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "Gap analysis failed" }, { status: 500 });
    }
}
