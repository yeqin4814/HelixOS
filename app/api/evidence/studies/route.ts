import { NextResponse } from "next/server";
import { getWorkflowStudiesFromDB, upsertWorkflowStudyInDB } from "@/lib/evidence-center/workflow-studies-db";
import { requireRole } from "@/lib/api/route-security";

export async function GET(req: Request) {
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const studies = await getWorkflowStudiesFromDB();
        return NextResponse.json({ studies });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to fetch studies" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const body = await req.json();
        const study = await upsertWorkflowStudyInDB(body);
        return NextResponse.json({ study });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to save study" }, { status: 500 });
    }
}
