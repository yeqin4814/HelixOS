import { NextRequest, NextResponse } from 'next/server';

import { approvalPolicyProfileSchema } from '@/packages/domains/contracts/src/schemas';
import {
  getActivePolicyProfile,
  setActivePolicyProfile,
} from '@/lib/services/contracts/approval-policy-profile-store';

// GET /api/contracts/policy — returns the active governance approval policy.
export async function GET(): Promise<NextResponse> {
  try {
    const profile = await getActivePolicyProfile();
    return NextResponse.json({ success: true, profile }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load policy profile';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// PUT /api/contracts/policy — replaces the active approval policy.
// 422 on schema-invalid payloads (the validation boundary); 400 on malformed
// request bodies; 200 on a successful upsert.
export async function PUT(request: NextRequest): Promise<NextResponse> {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid request payload' },
      { status: 400 }
    );
  }

  const parsed = approvalPolicyProfileSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: 'ApprovalPolicyProfile failed validation', issues: parsed.error.issues },
      { status: 422 }
    );
  }

  try {
    const profile = await setActivePolicyProfile(parsed.data);
    return NextResponse.json({ success: true, profile }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to persist policy profile';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
