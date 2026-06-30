import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/api/route-security';
import { withApiHandler } from '@/lib/api/response-helpers';
import { safetyAuditService } from '@/lib/services/safety/audit-service';

export async function GET(request: Request) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireRole(req, ['pv_admin', 'pv_reviewer']);
    if ('response' in authResult) return authResult.response;

    const signalId = new URL(req.url).searchParams.get('signalId');
    if (!signalId) {
      return NextResponse.json({ error: 'signalId is required' }, { status: 400 });
    }

    const events = await safetyAuditService.listSignalEvents(signalId);
    return NextResponse.json({ events });
  })(request);
}
