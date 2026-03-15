import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { z } from "zod";
import { requireRole, validateJson } from "@/lib/api/route-security";

const QUERY_SQL: Record<string, string> = {
    prediabetes_patient_condition_counts:
        'SELECT patient_id, COUNT(*) as cond_count FROM synthea_conditions WHERE display = "Prediabetes" GROUP BY patient_id',
};

const requestSchema = z.object({
    queryId: z.enum(["prediabetes_patient_condition_counts"]),
    studyId: z.string(),
});

export async function POST(req: Request) {
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const body = await req.json();
        const validation = validateJson(requestSchema, body);
        if ("response" in validation) return validation.response;
        const { queryId, studyId } = validation.data;

        // Governance Gate: Check Study Status
        const studyRows = await db.query("SELECT status FROM workflow_studies WHERE id = ?", [studyId]);
        if (studyRows.length === 0) {
            return NextResponse.json({ error: "Study not found" }, { status: 404 });
        }
        
        const studyStatus = studyRows[0].status;
        if (studyStatus !== 'locked' && !queryId.includes('count')) {
            // For hardening demo: we allow counts but block anything granular or outcome-related if not locked.
            // In a real system, 'prediabetes_patient_condition_counts' might be considered an outcome if it's the primary endpoint.
            return NextResponse.json({ 
                error: "Governance Firewall: Outcome data is restricted until the study protocol is 'Locked'.",
                currentStatus: studyStatus
            }, { status: 403 });
        }

        const sql = QUERY_SQL[queryId];
        const results = await db.query(sql);

        return NextResponse.json({ results });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "Query execution failed" }, { status: 500 });
    }
}

