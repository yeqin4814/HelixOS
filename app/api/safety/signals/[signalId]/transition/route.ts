import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole, validateJson } from '@/lib/api/route-security';
import { withApiHandler } from '@/lib/api/response-helpers';
import { safetyImportService } from '@/lib/services/safety/import-service';
import { safetyAuditService } from '@/lib/services/safety/audit-service';

const transitionSchema = z.object({
  toState: z.enum(['candidate', 'in_review', 'monitor', 'confirmed', 'closed']),
  rationale: z.string().trim().min(1),
});

export async function POST(request: Request, context: { params: Promise<{ signalId: string }> }) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireRole(req, ['pv_admin', 'pv_reviewer']);
    if ('response' in authResult) return authResult.response;

    const payload = validateJson(transitionSchema, await req.json());
    if ('response' in payload) return payload.response;

    try {
      const { signalId } = await context.params;
      const result = await safetyImportService.transitionSignal({
        signalId,
        toState: payload.data.toState,
        actor: authResult.user.id,
        actorRole: authResult.user.role as 'pv_admin' | 'pv_reviewer',
        rationale: payload.data.rationale,
      });

      const auditEvent = await safetyAuditService.recordTransitionAction({
        actor: authResult.user.id,
        actorRole: authResult.user.role as 'pv_admin' | 'pv_reviewer',
        signalId,
        fromState: result.transition.fromState,
        toState: result.transition.toState,
        rationale: result.transition.rationale,
      });

      return NextResponse.json({ signal: result.signal, transition: result.transition, auditEvent });
    } catch (error: unknown) {
      console.error('Failed to transition Safety signal:', error);
      const message = error instanceof Error ? error.message : 'Failed to transition signal';
      if (message.includes('not found')) {
        return NextResponse.json({ error: message }, { status: 404 });
      }
      if (message.includes('Assignment is required')) {
        return NextResponse.json({ error: message }, { status: 400 });
      }
      throw error;
    }
  })(request);
}
