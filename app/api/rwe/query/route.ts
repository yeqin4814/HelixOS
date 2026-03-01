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
});

export async function POST(req: Request) {
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const body = await req.json();
        const validation = validateJson(requestSchema, body);
        if ("response" in validation) return validation.response;
        const { queryId } = validation.data;

        const sql = QUERY_SQL[queryId];
        const results = await db.query(sql);

        return NextResponse.json({ results });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "Query execution failed" }, { status: 500 });
    }
}
