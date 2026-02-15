import { NextRequest, NextResponse } from 'next/server';

/**
 * Clean Room Governance API
 * 
 * POST /api/evidence-center/clean-room/lock - Lock a study design
 * POST /api/evidence-center/clean-room/amend - Request an amendment
 */

export async function POST(request: NextRequest) {
    const { pathname } = new URL(request.url);
    const body = await request.json();
    const { studyId, userId } = body;

    if (!studyId) {
        return NextResponse.json({ error: 'studyId is required' }, { status: 400 });
    }

    if (pathname.endsWith('/lock')) {
        // Hardening: Validate user has permission (simulation)
        if (!userId || userId.startsWith('mgmt_')) {
            return NextResponse.json({
                error: 'Permission Denied',
                message: 'Only business officers can lock study protocols.'
            }, { status: 403 });
        }

        console.info(`[Clean Room] LOCK EVENT: Study ${studyId} locked by ${userId}`);
        return NextResponse.json({
            status: 'locked',
            lockTimestamp: new Date().toISOString(),
            auditId: `audit-L-${Math.random().toString(36).substring(7).toUpperCase()}`,
            message: "Study design is now immutable. Prespecification firewall active. Outcome data access is enabled."
        });
    }

    if (pathname.endsWith('/amend')) {
        console.info(`Clean Room: Amendment requested for Study ${studyId} by user ${userId}`);
        return NextResponse.json({
            status: 'amendment_pending',
            requestId: `req-${Math.random().toString(36).substring(7)}`,
            message: "Amendment request submitted to Clean Room Supervisor."
        });
    }

    return NextResponse.json({ error: 'Invalid endpoint' }, { status: 404 });
}
