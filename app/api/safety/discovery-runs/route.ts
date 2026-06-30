import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole, validateJson } from '@/lib/api/route-security';
import { withApiHandler } from '@/lib/api/response-helpers';
import { safetyConfigService } from '@/lib/services/safety/config-service';
import { buildDiscoveryRunPlan } from '@/lib/services/safety/discovery-intent-service';

const runSchema = z.object({
  query: z.string().min(1),
});

export async function POST(request: Request) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireRole(req, ['pv_admin', 'pv_reviewer']);
    if ('response' in authResult) return authResult.response;

    const payload = validateJson(runSchema, await req.json());
    if ('response' in payload) return payload.response;

    const config = await safetyConfigService.getConfigOverview();
    const plan = buildDiscoveryRunPlan(payload.data.query, config.products);

    return NextResponse.json({
      run: plan,
    });
  })(request);
}