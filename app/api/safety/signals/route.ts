import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuthenticated } from '@/lib/api/route-security';
import { jsonBadRequest, withApiHandler } from '@/lib/api/response-helpers';
import { safetyImportService } from '@/lib/services/safety/import-service';

const querySchema = z.object({
  state: z.enum(['candidate', 'in_review', 'monitor', 'confirmed', 'closed']).optional(),
  productId: z.string().optional(),
  sourceVersionId: z.string().optional(),
});

export const GET = withApiHandler(async (request: Request): Promise<NextResponse> => {
  const authResult = await requireAuthenticated(request);
  if ('response' in authResult) return authResult.response;

  const raw = Object.fromEntries(new URL(request.url).searchParams.entries());
  const parsed = querySchema.safeParse(raw);
  if (!parsed.success) {
    return jsonBadRequest('Invalid query parameters');
  }

  const signals = await safetyImportService.listSignalsWithContext(parsed.data);
  return NextResponse.json({ signals });
});
