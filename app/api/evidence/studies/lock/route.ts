import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/api/route-security";

export async function POST(req: Request) {
    const authResult = await requireRole(req, ["admin", "business_user", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const { studyId } = await req.json();
        if (!studyId) return NextResponse.json({ error: "Missing studyId" }, { status: 400 });

        // Generate a digital signature (mocking real signing)
        const signature = `SIG-${Math.random().toString(36).substring(2, 10).toUpperCase()}-${Date.now()}`;
        const version = "1.0.1-LOCKED";

        await db.execute(`
            UPDATE workflow_studies 
            SET status = 'locked', 
                lock_status = 'locked',
                version = ?,
                digital_signature = ?,
                updated_at = ?
            WHERE id = ?
        `, [version, signature, new Date().toISOString(), studyId]);

        return NextResponse.json({ success: true, version, signature });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to lock study" }, { status: 500 });
    }
}
