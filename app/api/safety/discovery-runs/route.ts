import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole, validateJson } from '@/lib/api/route-security';
import { safetyConfigService } from '@/lib/services/safety/config-service';
import { buildDiscoveryRunPlan } from '@/lib/services/safety/discovery-intent-service';

const runSchema = z.object({
  query: z.string().min(1),
});

export async function POST(request: Request) {
  const authResult = await requireRole(request, ['pv_admin', 'pv_reviewer']);
  if ('response' in authResult) return authResult.response;

  const payload = validateJson(runSchema, await request.json());
  if ('response' in payload) return payload.response;

  try {
    const config = await safetyConfigService.getConfigOverview();
    const plan = buildDiscoveryRunPlan(payload.data.query, config.products);

    return NextResponse.json({
      run: plan,
    });
  } catch (error) {
    console.error('Failed to build Safety discovery run plan:', error);
    return NextResponse.json({ error: 'Failed to build discovery run plan' }, { status: 500 });
  }
}