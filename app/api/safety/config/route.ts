import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole, validateJson } from '@/lib/api/route-security';
import { withApiHandler } from '@/lib/api/response-helpers';
import { safetyConfigService } from '@/lib/services/safety/config-service';
import { safetyAuditService } from '@/lib/services/safety/audit-service';

const configSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('product'),
    name: z.string().min(1),
    activeIngredient: z.string().min(1),
    indication: z.string().optional(),
    status: z.enum(['active', 'inactive']),
  }),
  z.object({
    kind: z.literal('event'),
    meddraCode: z.string().optional(),
    meddraPreferredTerm: z.string().min(1),
    status: z.enum(['active', 'inactive']),
  }),
  z.object({
    kind: z.literal('rule'),
    productId: z.string().min(1),
    eventId: z.string().min(1),
    minimumFaeersCount: z.number().int().nonnegative(),
    minimumLiteratureCount: z.number().int().nonnegative(),
    confidenceThreshold: z.number().min(0).max(1),
    active: z.boolean(),
    cadence: z.string().min(1),
  }),
]);

export async function GET(request: Request) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireRole(req, ['pv_admin', 'pv_reviewer', 'pv_read_only']);
    if ('response' in authResult) return authResult.response;

    const config = await safetyConfigService.getConfigOverview();
    return NextResponse.json(config);
  })(request);
}

export async function POST(request: Request) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireRole(req, ['pv_admin']);
    if ('response' in authResult) return authResult.response;

    const payload = validateJson(configSchema, await req.json());
    if ('response' in payload) return payload.response;

    const data = payload.data;
    if (data.kind === 'product') {
      const product = await safetyConfigService.createMonitoredProduct(data);
      await safetyAuditService.recordConfigChangeAction({
        actor: authResult.user.id,
        actorRole: authResult.user.role as 'pv_admin',
        changeType: 'product_created',
        targetId: product.id,
        detail: product.name,
      });
      return NextResponse.json({ product }, { status: 201 });
    }
    if (data.kind === 'event') {
      const event = await safetyConfigService.createMonitoredEvent(data);
      await safetyAuditService.recordConfigChangeAction({
        actor: authResult.user.id,
        actorRole: authResult.user.role as 'pv_admin',
        changeType: 'event_created',
        targetId: event.id,
        detail: event.meddraPreferredTerm,
      });
      return NextResponse.json({ event }, { status: 201 });
    }

    const rule = await safetyConfigService.createDetectionRule(data);
    await safetyAuditService.recordConfigChangeAction({
      actor: authResult.user.id,
      actorRole: authResult.user.role as 'pv_admin',
      changeType: 'detection_rule_updated',
      targetId: rule.id,
      detail: `Cadence ${rule.cadence}`,
    });
    return NextResponse.json({ rule }, { status: 201 });
  })(request);
}
