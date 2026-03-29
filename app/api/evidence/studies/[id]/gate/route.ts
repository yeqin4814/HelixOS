import { NextResponse } from "next/server";
import { getEvidenceStudyByIdFromDB, upsertEvidenceStudyInDB } from "@/lib/evidence-center/workflow-studies-db";
import { requireRole } from "@/lib/api/route-security";
import { EvidenceStudyStage } from "@/lib/evidence-center/types";

const STAGE_ORDER: EvidenceStudyStage[] = ["intake", "feasibility", "analytic_design", "execution_review", "governance", "reporting", "completed"];

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const study = await getEvidenceStudyByIdFromDB(id);
        if (!study) return NextResponse.json({ error: "Study not found" }, { status: 404 });

        const { nextStage } = await req.json();
        const currentStageIndex = STAGE_ORDER.indexOf(study.stage);
        const nextStageIndex = STAGE_ORDER.indexOf(nextStage);

        if (nextStageIndex <= currentStageIndex) {
            // Moving backwards or same stage is always allowed if we just update the status
            study.stage = nextStage;
            await upsertEvidenceStudyInDB(study);
            return NextResponse.json({ study });
        }

        // Moving forward requires gate check
        const currentGate = study.gateChecks[study.stage];
        if (currentGate) {
            const missing = currentGate.requiredArtifacts.filter(art => !currentGate.completedChecks.includes(art));
            if (missing.length > 0) {
                return NextResponse.json({ 
                    error: "Gate locked: Missing required artifacts", 
                    missing,
                    lockedReason: currentGate.lockedReason 
                }, { status: 403 });
            }
        }

        // Check if skipping stages
        if (nextStageIndex > currentStageIndex + 1) {
            return NextResponse.json({ error: "Cannot skip stages" }, { status: 400 });
        }

        // Advance
        study.stage = nextStage as EvidenceStudyStage;
        study.stageStatus = "in_progress";
        
        // Unlock the new stage in gateChecks if it was locked
        if (study.gateChecks[study.stage]) {
            study.gateChecks[study.stage]!.lockedReason = null;
        }

        await upsertEvidenceStudyInDB(study);
        return NextResponse.json({ study });
    } catch (error) {
        return NextResponse.json({ error: "Failed to process gate transition" }, { status: 500 });
    }
}
