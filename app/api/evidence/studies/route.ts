import { NextResponse } from "next/server";
import { getEvidenceStudiesFromDB, upsertEvidenceStudyInDB, getWorkflowStudiesFromDB, upsertWorkflowStudyInDB } from "@/lib/evidence-center/workflow-studies-db";
import { requireRole } from "@/lib/api/route-security";
import { createDefaultEvidenceStudy } from "@/lib/evidence-center/workflow-studies";

export async function GET(req: Request) {
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const studies = await getEvidenceStudiesFromDB();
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
        
        // Handle Protocol Import
        if (body.origin === 'protocol_engine' && body.protocolId) {
            const newStudy = createDefaultEvidenceStudy(
                `EV-IMP-${Date.now()}`,
                body.title || "Imported Protocol",
                "protocol_engine"
            );
            newStudy.linkedProtocolId = body.protocolId;
            // Add PICO artifact if provided
            if (body.pico) {
                newStudy.artifacts.push({
                    id: `art-${Date.now()}`,
                    type: 'pico',
                    title: 'Imported PICO Parameters',
                    status: 'completed',
                    updatedAt: new Date().toISOString(),
                    source: 'imported',
                    metadata: body.pico
                });
            }

            const study = await upsertEvidenceStudyInDB(newStudy);
            return NextResponse.json({ study });
        }

        // Handle creating new study-wizard study
        if (body.title && !body.id) {
            const newStudy = createDefaultEvidenceStudy(`EV-${Date.now()}`, body.title, "wizard");
            const study = await upsertEvidenceStudyInDB(newStudy);
            return NextResponse.json({ study });
        }

        // Backward-compatible path for old WorkflowStudyDraftInput
        if (body.element && body.stakeholderMode) {
            const oldStudy = await upsertWorkflowStudyInDB(body);
            return NextResponse.json({ study: oldStudy });
        }

        // Handle direct EvidenceStudy upsert
        if (body.id && body.stage && body.origin) {
            const study = await upsertEvidenceStudyInDB(body);
            return NextResponse.json({ study });
        }

        return NextResponse.json({ error: "Invalid study payload" }, { status: 400 });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to save study" }, { status: 500 });
    }
}
