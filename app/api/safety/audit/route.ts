import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/api/route-security';
import { safetyAuditService } from '@/lib/services/safety/audit-service';

export async function GET(request: Request) {
  const authResult = await requireRole(request, ['pv_admin', 'pv_reviewer']);
  if ('response' in authResult) return authResult.response;

  try {
    const signalId = new URL(request.url).searchParams.get('signalId');
    if (!signalId) {
      return NextResponse.json({ error: 'signalId is required' }, { status: 400 });
    }

    const events = await safetyAuditService.listSignalEvents(signalId);
    return NextResponse.json({ events });
  } catch (error) {
    console.error('Failed to load Safety audit events:', error);
    return NextResponse.json({ error: 'Failed to load audit events' }, { status: 500 });
  }
}
