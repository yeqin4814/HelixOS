import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAuthenticated } from "@/lib/api/route-security";
import { getCohortIntentArtifact } from "@/lib/server/cohort-library-intent";
import { resolveWorkspaceIdFromAuthUser } from "@/lib/api/workspace-resolution";
import { extractCohortCriteria } from "@/lib/evidence-center/cohort-criteria-extractor";

const extractSchema = z.object({
    protocolId: z.string().min(1),
    fallbackText: z.string().optional().default(""),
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

    const parsed = extractSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { error: "Invalid request payload", details: parsed.error.flatten() },
            { status: 400 }
        );
    }

    const workspaceId = resolveWorkspaceIdFromAuthUser(auth.user || {});
    const artifact = await getCohortIntentArtifact({
        workspaceId,
        protocolId: parsed.data.protocolId,
    });

    const criteria = artifact?.payload?.criteria || [];
    const extracted = extractCohortCriteria({
        intentCriteria: criteria,
        fallbackText: parsed.data.fallbackText,
        tasks: [],
    });

    const inclusion = extracted.inclusion.map((text) => ({ text, class: "inclusion" as const }));
    const exclusion = extracted.exclusion.map((text) => ({ text, class: "exclusion" as const }));

    const hasPersistedCriteria = criteria.length > 0;
    const hasFallbackCriteria = inclusion.length + exclusion.length > 0;
    const confidence = hasPersistedCriteria
        ? artifact?.payload?.confidence?.overall ?? 0.85
        : hasFallbackCriteria
            ? 0.6
            : 0.5;

    return NextResponse.json({
        success: true,
        protocolId: parsed.data.protocolId,
        source: hasPersistedCriteria ? "persisted_markdown" : "client_fallback",
        inclusion,
        exclusion,
        confidence,
        method: extracted.method === "structured" ? "hybrid" : "heuristic",
        agentRecommendation: "Review extracted criteria and confirm before mapping.",
        sourceSections: {
            inclusion: inclusion.length > 0 ? "Eligibility > Inclusion" : null,
            exclusion: exclusion.length > 0 ? "Eligibility > Exclusion" : null,
        },
    });
}
