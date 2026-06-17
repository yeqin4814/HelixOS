import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAuthenticated } from "@/lib/api/route-security";
import { resolveWorkspaceIdFromAuthUser } from "@/lib/api/workspace-resolution";
import { cleanupStaleCohortIntentArtifacts } from "@/lib/server/cohort-library-intent";

const cleanupSchema = z.object({
    olderThanDays: z.number().int().min(1).max(3650).optional().default(7),
    dryRun: z.boolean().optional().default(false),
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

    const parsed = cleanupSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { error: "Invalid request payload", details: parsed.error.flatten() },
            { status: 400 }
        );
    }

    const workspaceId = resolveWorkspaceIdFromAuthUser(auth.user || {});
    const result = await cleanupStaleCohortIntentArtifacts({
        workspaceId,
        olderThanDays: parsed.data.olderThanDays,
        dryRun: parsed.data.dryRun,
    });

    return NextResponse.json({
        success: true,
        data: result,
    });
}
