import { NextResponse } from 'next/server';
import { requireAuthenticated } from '@/lib/api/route-security';
import { safetyImportService } from '@/lib/services/safety/import-service';

export async function GET(request: Request, context: { params: Promise<{ signalId: string }> }) {
  const authResult = await requireAuthenticated(request);
  if ('response' in authResult) return authResult.response;

  try {
    const { signalId } = await context.params;
    const detail = await safetyImportService.getSignalDetail(signalId);
    if (!detail) {
      return NextResponse.json({ error: 'Signal not found' }, { status: 404 });
    }

    return NextResponse.json(detail);
  } catch (error) {
    console.error('Failed to load Safety signal detail:', error);
    return NextResponse.json({ error: 'Failed to load signal detail' }, { status: 500 });
  }
}
