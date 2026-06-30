import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuthenticated } from '@/lib/api/route-security';
import { requireRole, validateJson } from '@/lib/api/route-security';
import { withApiHandler } from '@/lib/api/response-helpers';
import { safetyImportService } from '@/lib/services/safety/import-service';
import { safetyAuditService } from '@/lib/services/safety/audit-service';

const acceptedAssessmentSchema = z.object({
  text: z.string().trim().min(1),
  citations: z.array(
    z.object({
      id: z.string().trim().min(1),
      sourceType: z.enum(['faers_case', 'import_batch', 'detection_rule', 'literature']),
      label: z.string().trim().min(1),
    }),
  ),
});

const branchArtifactSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1),
  title: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  provenance: z.string().trim().min(1).optional(),
  reviewerDecision: z.enum(['accepted', 'rejected', 'needs_review']).optional(),
  rows: z.array(
    z.object({
      label: z.string().trim().min(1),
      value: z.string().trim().min(1),
    }),
  ),
  generatedAt: z.string().trim().min(1),
});

const assignmentSchema = z.object({
  assignedToUser: z.string().trim().min(1).nullable().optional(),
  rationale: z.string().trim().min(1).optional(),
  acceptedAssessment: acceptedAssessmentSchema.optional(),
  branchArtifact: branchArtifactSchema.optional(),
}).superRefine((value, ctx) => {
  const operationCount = [
    value.assignedToUser !== undefined,
    value.acceptedAssessment !== undefined,
    value.branchArtifact !== undefined,
  ].filter(Boolean).length;

  if (operationCount === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Exactly one of assignedToUser, acceptedAssessment, or branchArtifact is required',
    });
  }

  if (operationCount > 1) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Provide only one mutation per request: assignedToUser, acceptedAssessment, or branchArtifact',
    });
  }
});

export async function GET(request: Request, context: { params: Promise<{ signalId: string }> }) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireAuthenticated(req);
    if ('response' in authResult) return authResult.response;

    const { signalId } = await context.params;
    const detail = await safetyImportService.getSignalDetail(signalId);
    if (!detail) {
      return NextResponse.json({ error: 'Signal not found' }, { status: 404 });
    }

    return NextResponse.json(detail);
  })(request);
}

export async function PATCH(request: Request, context: { params: Promise<{ signalId: string }> }) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireRole(req, ['pv_admin', 'pv_reviewer']);
    if ('response' in authResult) return authResult.response;

    const payload = validateJson(assignmentSchema, await req.json());
    if ('response' in payload) return payload.response;

    try {
      const { signalId } = await context.params;
      const detail = await safetyImportService.getSignalDetail(signalId);
      if (!detail) {
        return NextResponse.json({ error: 'Signal not found' }, { status: 404 });
      }

      if (payload.data.acceptedAssessment) {
        const signal = await safetyImportService.acceptAssessment(signalId, payload.data.acceptedAssessment);
        const auditEvent = await safetyAuditService.recordAssessmentAcceptanceAction({
          actor: authResult.user.id,
          actorRole: authResult.user.role as 'pv_admin' | 'pv_reviewer',
          signalId,
          assessmentText: payload.data.acceptedAssessment.text,
        });

        return NextResponse.json({ signal, auditEvent });
      }

      if (payload.data.branchArtifact) {
        const signal = await safetyImportService.saveBranchArtifact(signalId, payload.data.branchArtifact);
        const auditEvent = await safetyAuditService.recordBranchArtifactAction({
          actor: authResult.user.id,
          actorRole: authResult.user.role as 'pv_admin' | 'pv_reviewer',
          signalId,
          artifactLabel: payload.data.branchArtifact.label,
        });

        return NextResponse.json({ signal, auditEvent });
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
      if (message.includes('not found')) {
        return NextResponse.json({ error: message }, { status: 404 });
      }
      throw error;
    }
  })(request);
}
