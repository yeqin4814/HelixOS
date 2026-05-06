import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole, validateJson } from '@/lib/api/route-security';
import { safetyImportService } from '@/lib/services/safety/import-service';
import { safetyAuditService } from '@/lib/services/safety/audit-service';

const importSchema = z.object({
  sourceType: z.enum(['FAERS', 'LITERATURE', 'CLINICAL_TRIAL', 'POST_MARKET']),
  sourceVersion: z.string().min(1),
  totalRecords: z.number().int().nonnegative(),
  successfulRecords: z.number().int().nonnegative(),
  failedRecords: z.number().int().nonnegative(),
  errorSummary: z.string().optional(),
  completedAt: z.string().datetime(),
});

export async function GET(request: Request) {
  const authResult = await requireRole(request, ['pv_admin', 'pv_reviewer', 'pv_read_only']);
  if ('response' in authResult) return authResult.response;

  try {
    const imports = await safetyImportService.listImportManifests();
    return NextResponse.json({ imports });
  } catch (error) {
    console.error('Failed to list Safety imports:', error);
    return NextResponse.json({ error: 'Failed to list imports' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authResult = await requireRole(request, ['pv_admin']);
  if ('response' in authResult) return authResult.response;

  try {
    const payload = validateJson(importSchema, await request.json());
    if ('response' in payload) return payload.response;

    const manifest = await safetyImportService.createImportManifest({
      ...payload.data,
      importedByUser: authResult.user.id,
      completedAt: new Date(payload.data.completedAt),
    });

    const auditEvent = await safetyAuditService.recordImportAction({
      actor: authResult.user.id,
      actorRole: authResult.user.role as 'pv_admin',
      importId: manifest.importId,
      sourceVersionId: manifest.sourceVersionId,
      sourceType: manifest.sourceType,
      sourceVersion: manifest.sourceVersion,
    });

    return NextResponse.json({ import: manifest, auditEvent }, { status: 201 });
  } catch (error) {
    console.error('Failed to create Safety import manifest:', error);
    return NextResponse.json({ error: 'Failed to create import manifest' }, { status: 500 });
  }
}
