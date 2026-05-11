import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/api/route-security';
import { safetyConfigService } from '@/lib/services/safety/config-service';
import { inferDiscoveryIntent } from '@/lib/services/safety/discovery-intent-service';

export async function GET(request: Request) {
  const authResult = await requireRole(request, ['pv_admin', 'pv_reviewer', 'pv_read_only']);
  if ('response' in authResult) return authResult.response;

  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q')?.trim() ?? '';

  try {
    const config = await safetyConfigService.getConfigOverview();
    const intent = inferDiscoveryIntent(query, config.products);

    return NextResponse.json({
      query,
      intent,
      placeholder: query ? 'What are you researching?' : 'What are you researching?',
    });
  } catch (error) {
    console.error('Failed to infer Safety discovery intent:', error);
    return NextResponse.json({ error: 'Failed to infer discovery intent' }, { status: 500 });
  }
}