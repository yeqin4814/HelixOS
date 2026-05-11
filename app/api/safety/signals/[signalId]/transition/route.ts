import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole, validateJson } from '@/lib/api/route-security';
import { safetyImportService } from '@/lib/services/safety/import-service';
import { safetyAuditService } from '@/lib/services/safety/audit-service';

const transitionSchema = z.object({
  toState: z.enum(['candidate', 'in_review', 'monitor', 'confirmed', 'closed']),
  rationale: z.string().trim().min(1),
});

export async function POST(request: Request, context: { params: Promise<{ signalId: string }> }) {
  const authResult = await requireRole(request, ['pv_admin', 'pv_reviewer']);
  if ('response' in authResult) return authResult.response;

  try {
    const payload = validateJson(transitionSchema, await request.json());
    if ('response' in payload) return payload.response;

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
  } catch (error) {
    console.error('Failed to transition Safety signal:', error);
    const message = error instanceof Error ? error.message : 'Failed to transition signal';
    const status = message.includes('not found') ? 404 : message.includes('Assignment is required') ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
