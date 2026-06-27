import { NextRequest, NextResponse } from 'next/server';

import {
  approvalPolicyProfileSchema,
  needContractSchema,
  needContractStatusSchema,
} from '@/packages/domains/contracts/src/schemas';
import {
  createNeedContract,
  listNeedContracts,
  updateNeedContractStatus,
} from '@/lib/services/contracts/need-contract-store';
import { getActivePolicyProfile } from '@/lib/services/contracts/approval-policy-profile-store';
import {
  buildPolicyPrecheckActionRecord,
  buildStatusTransitionActionRecord,
  recordAgentAction,
} from '@/lib/services/contracts/agent-action-record-store';
import {
  emitNeedContractLifecycleEvent,
  getDataNeedsEventBus,
  type NeedContractLifecycleAction,
} from '@/lib/services/contracts/data-needs-events';
import type { NeedContract } from '@/packages/domains/contracts/src/schemas';
import { randomUUID } from 'crypto';

// Best-effort, append-only audit of the policy-precheck decision. Never blocks
// or alters the request path: a logging failure is swallowed so the contract
// response is unaffected.
async function logPolicyPrecheck(params: {
  needContractId: string;
  pass: boolean;
  reasons: string[];
}): Promise<void> {
  try {
    await recordAgentAction(
      buildPolicyPrecheckActionRecord({
        id: randomUUID(),
        needContractId: params.needContractId,
        pass: params.pass,
        reasons: params.reasons,
        createdAt: new Date().toISOString(),
      })
    );
  } catch {
    // intentionally swallowed — audit logging is best-effort
  }
}

// Best-effort Data Needs -> Data Strategy lifecycle event. Failures are
// swallowed inside emitNeedContractLifecycleEvent; never blocks the request.
async function publishLifecycle(
  action: NeedContractLifecycleAction,
  needContract: NeedContract
): Promise<void> {
  await emitNeedContractLifecycleEvent(getDataNeedsEventBus(), action, needContract);
}

// Best-effort audit record for a status transition (approve/activate).
async function logStatusTransition(needContract: NeedContract): Promise<void> {
  try {
    await recordAgentAction(
      buildStatusTransitionActionRecord({
        id: randomUUID(),
        needContractId: needContract.id,
        toStatus: needContract.status,
        actorRef: needContract.approved_by,
        createdAt: new Date().toISOString(),
      })
    );
  } catch {
    // intentionally swallowed — audit logging is best-effort
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const payload = await request.json();
    const maybeNeedContract = payload?.needContract ?? payload;
    const maybePolicyProfile = payload?.policyProfile;

    // Create endpoint owns identity: ignore any client-supplied id and assign a
    // server-generated UUID so a POST can never overwrite an existing contract
    // via the store's upsert path.
    const needContract = needContractSchema.parse({
      ...(typeof maybeNeedContract === 'object' && maybeNeedContract !== null
        ? maybeNeedContract
        : {}),
      id: randomUUID(),
    });
    // Precedence: explicit client-supplied profile wins; otherwise the
    // governance-configured active profile; otherwise the store's canonical
    // default. Resolving the active profile is best-effort — a read failure
    // falls back to undefined so createNeedContract uses DEFAULT_POLICY_PROFILE.
    let policyProfile = maybePolicyProfile
      ? approvalPolicyProfileSchema.parse(maybePolicyProfile)
      : undefined;
    if (!policyProfile) {
      try {
        policyProfile = await getActivePolicyProfile();
      } catch {
        policyProfile = undefined;
      }
    }

    const created = await createNeedContract({ needContract, policyProfile });

    await logPolicyPrecheck({
      needContractId: created.needContract.id,
      pass: created.policyPass,
      reasons: created.policyReasons,
    });

    if (!created.policyPass) {
      return NextResponse.json(
        {
          success: false,
          error: 'NeedContract failed policy precheck',
          policyReasons: created.policyReasons,
          needContract: created.needContract,
        },
        { status: 422 }
      );
    }

    await publishLifecycle('created', created.needContract);

    return NextResponse.json(
      {
        success: true,
        needContract: created.needContract,
        policyPass: created.policyPass,
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid request payload';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const url = request.nextUrl ?? new URL(request.url);
    const statusRaw = url.searchParams.get('status');
    const status = statusRaw ? needContractStatusSchema.parse(statusRaw) : undefined;

    const contracts = await listNeedContracts({ status });
    return NextResponse.json({ success: true, count: contracts.length, contracts });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to list NeedContracts';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  try {
    const payload = await request.json();
    const id = String(payload?.id ?? '').trim();
    const toStatus = needContractStatusSchema.parse(payload?.toStatus);

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'id is required' },
        { status: 400 }
      );
    }

    const approvedBy = typeof payload?.approvedBy === 'string' ? payload.approvedBy.trim() : '';
    const approvedAt = typeof payload?.approvedAt === 'string' ? payload.approvedAt.trim() : '';
    const closedReason = typeof payload?.closedReason === 'string' ? payload.closedReason.trim() : '';

    if (toStatus === 'approved' && (!approvedBy || !approvedAt)) {
      return NextResponse.json(
        { success: false, error: 'approved status requires approvedBy and approvedAt' },
        { status: 400 }
      );
    }

    if (toStatus === 'closed' && !closedReason) {
      return NextResponse.json(
        { success: false, error: 'closed status requires closedReason' },
        { status: 400 }
      );
    }

    const updated = await updateNeedContractStatus({
      id,
      toStatus,
      approvedBy: approvedBy || undefined,
      approvedAt: approvedAt || undefined,
      closedReason: closedReason || undefined,
    });

    if (updated.status === 'approved') {
      await logStatusTransition(updated);
      await publishLifecycle('approved', updated);
    } else if (updated.status === 'active') {
      await logStatusTransition(updated);
      await publishLifecycle('activated', updated);
    }

    return NextResponse.json({ success: true, needContract: updated }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update NeedContract status';

    if (/Invalid NeedContract status transition/i.test(message)) {
      return NextResponse.json({ success: false, error: message }, { status: 409 });
    }

    if (/NeedContract not found/i.test(message)) {
      return NextResponse.json({ success: false, error: message }, { status: 404 });
    }

    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
