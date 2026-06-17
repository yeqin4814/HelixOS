import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAuthenticated } from "@/lib/api/route-security";
import { resolveWorkspaceIdFromAuthUser } from "@/lib/api/workspace-resolution";
import { createCodeSetRequest } from "@/lib/server/cohort-code-list";

const requestSchema = z.object({
    protocolId: z.string().min(1),
    protocolTitle: z.string().optional(),
    sourceFileName: z.string().optional(),
    extractionMethod: z.string().optional(),
    missingCodeSets: z.array(z.string().min(1)).min(1),
    rationale: z.string().optional(),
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

    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { error: "Invalid request payload", details: parsed.error.flatten() },
            { status: 400 }
        );
    }

    const workspaceId = resolveWorkspaceIdFromAuthUser(auth.user || {});
    const created = await createCodeSetRequest({
        workspaceId,
        ...parsed.data,
    });

    return NextResponse.json({
        request: created,
        message: "Code set request submitted.",
    });
}
