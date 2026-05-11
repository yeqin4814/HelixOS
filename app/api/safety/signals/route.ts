import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuthenticated } from '@/lib/api/route-security';
import { safetyImportService } from '@/lib/services/safety/import-service';

const querySchema = z.object({
  state: z.enum(['candidate', 'in_review', 'monitor', 'confirmed', 'closed']).optional(),
  productId: z.string().optional(),
  sourceVersionId: z.string().optional(),
});

export async function GET(request: Request) {
  const authResult = await requireAuthenticated(request);
  if ('response' in authResult) return authResult.response;

  try {
    const raw = Object.fromEntries(new URL(request.url).searchParams.entries());
    const parsed = querySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid query parameters' }, { status: 400 });
    }

    const signals = await safetyImportService.listSignalsWithContext(parsed.data);
    return NextResponse.json({ signals });
  } catch (error) {
    console.error('Failed to list Safety signals:', error);
    return NextResponse.json({ error: 'Failed to list signals' }, { status: 500 });
  }
}
