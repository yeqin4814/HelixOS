import { NextResponse } from "next/server";

import { requireAuthenticated } from "@/lib/api/route-security";
import { resolveWorkspaceIdFromAuthUser } from "@/lib/api/workspace-resolution";
import { createCodeListIngestion, parseCodeListContent } from "@/lib/server/cohort-code-list";

export async function POST(request: Request) {
    const auth = await requireAuthenticated(request);
    if ("response" in auth) return auth.response;

    let formData: FormData;
    try {
        formData = await request.formData();
    } catch {
        return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const file = formData.get("file") as File | null;
    const protocolId = String(formData.get("protocolId") || "").trim();

    if (!file || !protocolId) {
        return NextResponse.json({ error: "file and protocolId are required" }, { status: 400 });
    }

    const content = await file.text();
    const parsed = parseCodeListContent({ content, fileName: file.name });

    if (parsed.codes.length === 0) {
        return NextResponse.json(
            {
                error: "No valid codes found in uploaded file",
                diagnostics: parsed.diagnostics,
            },
            { status: 422 }
        );
    }

    const workspaceId = resolveWorkspaceIdFromAuthUser(auth.user || {});
    const ingestion = await createCodeListIngestion({
        workspaceId,
        protocolId,
        fileName: file.name,
        codes: parsed.codes,
        diagnostics: parsed.diagnostics,
    });

    return NextResponse.json({
        nextAction: "finalize_required",
        ingestion,
        preview: parsed.codes.slice(0, 10),
    });
}
