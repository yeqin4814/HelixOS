import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/api/route-security';
import { withApiHandler } from '@/lib/api/response-helpers';
import { safetyConfigService } from '@/lib/services/safety/config-service';
import { inferDiscoveryIntent } from '@/lib/services/safety/discovery-intent-service';

export async function GET(request: Request) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireRole(req, ['pv_admin', 'pv_reviewer', 'pv_read_only']);
    if ('response' in authResult) return authResult.response;

    const query = new URL(req.url).searchParams.get('q')?.trim() ?? '';

    const config = await safetyConfigService.getConfigOverview();
    const intent = inferDiscoveryIntent(query, config.products);

    return NextResponse.json({
      query,
      intent,
      placeholder: query ? 'What are you researching?' : 'What are you researching?',
    });
  })(request);
}