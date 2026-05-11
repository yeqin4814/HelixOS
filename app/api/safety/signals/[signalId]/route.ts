import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuthenticated } from '@/lib/api/route-security';
import { requireRole, validateJson } from '@/lib/api/route-security';
import { safetyImportService } from '@/lib/services/safety/import-service';
import { safetyAuditService } from '@/lib/services/safety/audit-service';

const assignmentSchema = z.object({
  assignedToUser: z.string().trim().min(1).nullable().optional(),
  rationale: z.string().trim().min(1).optional(),
});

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

export async function PATCH(request: Request, context: { params: Promise<{ signalId: string }> }) {
  const authResult = await requireRole(request, ['pv_admin', 'pv_reviewer']);
  if ('response' in authResult) return authResult.response;

  try {
    const payload = validateJson(assignmentSchema, await request.json());
    if ('response' in payload) return payload.response;

    const { signalId } = await context.params;
    const detail = await safetyImportService.getSignalDetail(signalId);
    if (!detail) {
      return NextResponse.json({ error: 'Signal not found' }, { status: 404 });
    }

    const signal = await safetyImportService.assignSignal({
      signalId,
      assignedToUser: payload.data.assignedToUser ?? null,
    });

    const auditEvent = await safetyAuditService.recordAssignmentAction({
      actor: authResult.user.id,
      actorRole: authResult.user.role as 'pv_admin' | 'pv_reviewer',
      signalId,
      previousAssignee: detail.signal.assignedToUser ?? null,
      assignedToUser: signal.assignedToUser ?? null,
      rationale: payload.data.rationale,
    });

    return NextResponse.json({ signal, auditEvent });
  } catch (error) {
    console.error('Failed to assign Safety signal:', error);
    const message = error instanceof Error ? error.message : 'Failed to assign signal';
    const status = message.includes('not found') ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
