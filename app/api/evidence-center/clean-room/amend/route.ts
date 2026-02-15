import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    const body = await request.json();
    const { studyId, userId, rationale } = body;

    if (!studyId) {
        return NextResponse.json({ error: 'studyId is required' }, { status: 400 });
    }

    if (!rationale || rationale.length < 10) {
        return NextResponse.json({
            error: 'Invalid Rationale',
            message: 'A detailed amendment rationale (min 10 chars) is required to unlock a protocol.'
        }, { status: 400 });
    }

    console.info(`[Clean Room] AMENDMENT REQUEST: Study ${studyId} by ${userId}. Rationale: ${rationale}`);
    return NextResponse.json({
        status: 'amendment_pending',
        requestId: `req-A-${Math.random().toString(36).substring(7).toUpperCase()}`,
        message: "Amendment request submitted to Clean Room Supervisor. Study remains locked until approval."
    });
}
