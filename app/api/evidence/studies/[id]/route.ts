import { NextResponse } from "next/server";
import { getEvidenceStudyByIdFromDB, upsertEvidenceStudyInDB } from "@/lib/evidence-center/workflow-studies-db";
import { requireRole } from "@/lib/api/route-security";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const study = await getEvidenceStudyByIdFromDB(id);
        if (!study) return NextResponse.json({ error: "Study not found" }, { status: 404 });
        return NextResponse.json({ study });
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch study" }, { status: 500 });
    }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const existing = await getEvidenceStudyByIdFromDB(id);
        if (!existing) return NextResponse.json({ error: "Study not found" }, { status: 404 });

        const body = await req.json();
        const updated = { ...existing, ...body };
        
        const study = await upsertEvidenceStudyInDB(updated);
        return NextResponse.json({ study });
    } catch (error) {
        return NextResponse.json({ error: "Failed to update study" }, { status: 500 });
    }
}
