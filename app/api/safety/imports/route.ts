import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole, validateJson } from '@/lib/api/route-security';
import { withApiHandler } from '@/lib/api/response-helpers';
import { safetyImportService } from '@/lib/services/safety/import-service';
import { safetyAuditService } from '@/lib/services/safety/audit-service';

const importSchema = z.object({
  trigger: z.enum(['scheduled', 'manual']),
  sourceVersion: z.string().min(1),
  completedAt: z.string().datetime(),
  importWindow: z.object({
    start: z.string().datetime(),
    end: z.string().datetime(),
  }),
  rows: z.array(
    z.object({
      productId: z.string().min(1),
      eventId: z.string().min(1),
      faersCount: z.number().int().nonnegative(),
      confidence: z.number().min(0).max(1),
    }),
  ),
});

export async function GET(request: Request) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireRole(req, ['pv_admin', 'pv_reviewer', 'pv_read_only']);
    if ('response' in authResult) return authResult.response;

    const imports = await safetyImportService.listImportManifests();
    return NextResponse.json({ imports });
  })(request);
}

export async function POST(request: Request) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireRole(req, ['pv_admin']);
    if ('response' in authResult) return authResult.response;

    try {
      const payload = validateJson(importSchema, await req.json());
    if ('response' in payload) return payload.response;

      const result = await safetyImportService.executeFaersImport({
        trigger: payload.data.trigger,
        sourceVersion: payload.data.sourceVersion,
        importedByUser: authResult.user.id,
        completedAt: new Date(payload.data.completedAt),
        importWindow: {
          start: new Date(payload.data.importWindow.start),
          end: new Date(payload.data.importWindow.end),
        },
        rows: payload.data.rows,
      });

      const auditEvent = await safetyAuditService.recordImportAction({
        actor: authResult.user.id,
        actorRole: authResult.user.role as 'pv_admin',
        importId: result.import.importId,
        sourceVersionId: result.import.sourceVersionId,
        sourceType: result.import.sourceType,
        sourceVersion: result.import.sourceVersion,
      });

      return NextResponse.json(
        {
          import: result.import,
          summary: result.summary,
          auditEvent,
        },
        { status: 201 },
      );
    } catch (error) {
      if (error instanceof Error && /recently imported/i.test(error.message)) {
        return NextResponse.json({ error: error.message }, { status: 409 });
      }

      throw error;
    }
  })(request);
}
