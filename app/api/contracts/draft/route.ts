import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';

import { draftNeedContractFromBrief } from '@/lib/services/contracts/need-contract-drafter';
import {
  buildDraftActionRecord,
  recordAgentAction,
} from '@/lib/services/contracts/agent-action-record-store';

// Best-effort, append-only audit of the agent drafting action. Never blocks or
// alters the response — a logging failure is swallowed so the draft is returned
// regardless.
async function logDraft(confidence: number, draftedFields: string[]): Promise<void> {
  try {
    await recordAgentAction(
      buildDraftActionRecord({
        id: randomUUID(),
        confidence,
        draftedFields,
        createdAt: new Date().toISOString(),
      })
    );
  } catch {
    // intentionally swallowed — audit logging is best-effort
  }
}

// POST /api/contracts/draft — agent-assisted NeedContract drafting.
// Returns a draft (fields + per-field confidence + provenance + overall
// confidence). The human still reviews and submits via /api/contracts/needs;
// this endpoint never persists a contract.
export async function POST(request: NextRequest): Promise<NextResponse> {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid request payload' },
      { status: 400 }
    );
  }

  const brief =
    payload && typeof payload === 'object' && 'brief' in payload
      ? String((payload as { brief: unknown }).brief ?? '')
      : '';

  if (!brief.trim()) {
    return NextResponse.json(
      { success: false, error: 'A non-empty brief is required' },
      { status: 400 }
    );
  }

  const draft = draftNeedContractFromBrief(brief);

  await logDraft(draft.overallConfidence, Object.keys(draft.fields));

  return NextResponse.json({ success: true, draft }, { status: 200 });
}
