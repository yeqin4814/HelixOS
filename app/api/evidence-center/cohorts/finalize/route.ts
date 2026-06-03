import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAuthenticated } from "@/lib/api/route-security";
import {
    resolveVerifierPrincipal,
    resolveWorkspaceIdFromAuthUser,
} from "@/lib/api/workspace-resolution";
import { finalizeCohortIntentArtifact, getCohortIntentArtifact } from "@/lib/server/cohort-library-intent";

const finalizeSchema = z.object({
    protocolId: z.string().min(1),
    mappingReviews: z
        .array(
            z.object({
                term: z.string().min(1),
                decision: z.enum(["approved", "rejected"]),
            })
        )
        .optional()
        .default([]),
    // User-edited criteria from the Confirm Criteria step. Optional for backward
    // compatibility; when supplied these replace the extractor's original criteria.
    editedCriteria: z
        .array(
            z.object({
                label: z.string().min(1),
                class: z.enum(["inclusion", "exclusion"]),
            })
        )
        .optional(),
});

export async function POST(request: Request) {
    const auth = await requireAuthenticated(request);
    if ("response" in auth) return auth.response;

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const parsed = finalizeSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { error: "Invalid request payload", details: parsed.error.flatten() },
            { status: 400 }
        );
    }

    const workspaceId = resolveWorkspaceIdFromAuthUser(auth.user || {});
    const protocolId = parsed.data.protocolId.trim();

    const existing = await getCohortIntentArtifact({ workspaceId, protocolId });
    if (!existing) {
        return NextResponse.json(
            { error: "Cohort intent artifact not found for protocol." },
            { status: 404 }
        );
    }

    const finalized = await finalizeCohortIntentArtifact({
        workspaceId,
        protocolId,
        verifiedBy: resolveVerifierPrincipal(auth.user || {}),
        mappingReviews: parsed.data.mappingReviews,
        editedCriteria: parsed.data.editedCriteria,
    });

    if (!finalized.ok) {
        const status = finalized.reason === "not_found" ? 404 : 422;
        return NextResponse.json(
            {
                error: finalized.message,
                reason: finalized.reason,
            },
            { status }
        );
    }

    return NextResponse.json({
        success: true,
        data: {
            id: finalized.artifact.id,
            protocolId: finalized.artifact.protocolId,
            status: finalized.artifact.status,
            verificationState: finalized.artifact.verificationState,
            verifiedBy: finalized.artifact.verifiedBy,
            verifiedAt: finalized.artifact.verifiedAt,
            idempotent: finalized.idempotent,
        },
    });
}
