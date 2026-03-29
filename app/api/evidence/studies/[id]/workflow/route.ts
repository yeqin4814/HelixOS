import { NextResponse } from "next/server";
import { getWorkflowStudyByIdFromDB } from "@/lib/evidence-center/workflow-studies-db";
import { requireRole } from "@/lib/api/route-security";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const workflow = await getWorkflowStudyByIdFromDB(id);
        if (!workflow) return NextResponse.json({ error: "Workflow study not found" }, { status: 404 });
        return NextResponse.json({ workflow });
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch workflow study" }, { status: 500 });
    }
}
