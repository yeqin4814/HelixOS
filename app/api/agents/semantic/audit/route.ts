import { NextResponse } from 'next/server';
import { fetchAuditLogs, logEASLAction } from '@/packages/core/agents/src/semantic/data';
import { OperationalAuditLog } from '@/lib/domain/semantic-types';
import { requireAuthenticated, requireRole } from '@/lib/api/route-security';

/**
 * GET /api/agents/semantic/audit
 * Retrieves high-stakes operational audit logs (EASL Guardian Trail)
 */
export async function GET(request: Request) {
    const authResult = await requireAuthenticated(request);
    if ("response" in authResult) return authResult.response;

    try {
        const { searchParams } = new URL(request.url);
        const requestorId = searchParams.get('requestorId') || undefined;

        const logs = await fetchAuditLogs(requestorId);

        return NextResponse.json({ logs });
    } catch (error) {
        console.error('Failed to fetch audit logs:', error);
        return NextResponse.json({ error: 'Failed to fetch audit' }, { status: 500 });
    }
}

/**
 * POST /api/agents/semantic/audit
 * Appends a new decision to the immutable audit trail
 */
export async function POST(request: Request) {
    const authResult = await requireRole(request, ["admin", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const body = await request.json();
        const log: OperationalAuditLog = {
            id: body.id || crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            ...body
        };

        await logEASLAction(log);

        return NextResponse.json({ success: true, id: log.id });
    } catch (error) {
        console.error('Failed to log audit action:', error);
        return NextResponse.json({ error: 'Failed to log audit' }, { status: 500 });
    }
}
