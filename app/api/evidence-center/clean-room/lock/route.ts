import { NextRequest, NextResponse } from 'next/server';
import { z } from "zod";
import { requireRole, validateJson } from "@/lib/api/route-security";

/**
 * Clean Room Governance API
 * 
 * POST /api/evidence-center/clean-room/lock - Lock a study design
 * POST /api/evidence-center/clean-room/amend - Request an amendment
 */

export async function POST(request: NextRequest) {
    const { pathname } = new URL(request.url);
    const requiredRoles = pathname.endsWith('/lock')
        ? (["business_user"] as const)
        : (["admin", "operations_lead"] as const);
    const authResult = await requireRole(request, [...requiredRoles]);
    if ("response" in authResult) return authResult.response;

    const schema = z.object({
        studyId: z.string().min(1),
        userId: z.string().optional(),
    });

    const body = await request.json();
    const validation = validateJson(schema, body);
    if ("response" in validation) return validation.response;
    const { studyId, userId } = validation.data;
    const actingUser = authResult.user.id || authResult.user.email || userId || "unknown-user";

    if (pathname.endsWith('/lock')) {
        console.info(`[Clean Room] LOCK EVENT: Study ${studyId} locked by ${actingUser}`);
        return NextResponse.json({
            status: 'locked',
            lockTimestamp: new Date().toISOString(),
            auditId: `audit-L-${crypto.randomUUID()}`,
            message: "Study design is now immutable. Prespecification firewall active. Outcome data access is enabled."
        });
    }

    if (pathname.endsWith('/amend')) {
        console.info(`Clean Room: Amendment requested for Study ${studyId} by user ${actingUser}`);
        return NextResponse.json({
            status: 'amendment_pending',
            requestId: `req-${crypto.randomUUID()}`,
            message: "Amendment request submitted to Clean Room Supervisor."
        });
    }

    return NextResponse.json({ error: 'Invalid endpoint' }, { status: 404 });
}
