import { NextRequest, NextResponse } from 'next/server';
import { z } from "zod";
import { requireRole, validateJson } from "@/lib/api/route-security";

const amendSchema = z.object({
    studyId: z.string().min(1),
    userId: z.string().optional(),
    rationale: z.string().min(10),
});

export async function POST(request: NextRequest) {
    const authResult = await requireRole(request, ["admin", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    const body = await request.json();
    const validation = validateJson(amendSchema, body);
    if ("response" in validation) return validation.response;
    const { studyId, userId, rationale } = validation.data;
    const actingUser = authResult.user.id || authResult.user.email || userId || "unknown-user";

    console.info(`[Clean Room] AMENDMENT REQUEST: Study ${studyId} by ${actingUser}. Rationale: ${rationale}`);
    return NextResponse.json({
        status: 'amendment_pending',
        requestId: `req-A-${crypto.randomUUID()}`,
        message: "Amendment request submitted to Clean Room Supervisor. Study remains locked until approval."
    });
}
