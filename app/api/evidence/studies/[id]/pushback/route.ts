import { NextResponse } from "next/server";
import { getEvidenceStudyByIdFromDB, upsertEvidenceStudyInDB } from "@/lib/evidence-center/workflow-studies-db";
import { requireRole } from "@/lib/api/route-security";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const study = await getEvidenceStudyByIdFromDB(id);
        if (!study) return NextResponse.json({ error: "Study not found" }, { status: 404 });

        if (!study.pushback.eligible || !study.linkedProtocolId) {
            return NextResponse.json({ error: "Study not eligible for pushback to Protocol Engine" }, { status: 403 });
        }

        const body = await req.json(); // { approvedChanges: string[] }
        const { approvedChanges } = body;

        if (!approvedChanges || approvedChanges.length === 0) {
            return NextResponse.json({ error: "No approved changes to push" }, { status: 400 });
        }

        // Logic to push back to Protocol Engine would go here
        // We'll simulate success and update the study metadata
        study.pushback.lastPushedAt = new Date().toISOString();
        
        // Add an audit artifact or provenance record
        study.artifacts.push({
            id: `push-${Date.now()}`,
            type: "protocol_pushback_audit",
            name: `Pushback to ${study.linkedProtocolId}`,
            uri: `internal://evidence/pushback/${study.id}`,
            source: "manual",
            metadata: { approvedChanges }
        });

        const updated = await upsertEvidenceStudyInDB(study);
        return NextResponse.json({ study: updated, status: "pushed" });
    } catch (error) {
        return NextResponse.json({ error: "Failed to process pushback" }, { status: 500 });
    }
}
