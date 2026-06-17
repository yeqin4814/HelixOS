import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAuthenticated } from "@/lib/api/route-security";
import { buildDeterministicCodeAgentMappings } from "@/lib/server/cohort-code-list";

const supportSchema = z.object({
    protocolId: z.string().min(1),
    protocolTitle: z.string().optional(),
    criteriaTerms: z.array(z.string().min(1)).min(1),
    deepResearch: z.boolean().optional().default(false),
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

    const parsed = supportSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { error: "Invalid request payload", details: parsed.error.flatten() },
            { status: 400 }
        );
    }

    const mappings = buildDeterministicCodeAgentMappings(parsed.data.criteriaTerms);

    return NextResponse.json({
        nextAction: "finalize_required",
        supportRequest: {
            id: `code-agent-${parsed.data.protocolId}`,
            status: "completed",
        },
        mappings,
        terminologyServer: "Athena",
        researchBrief: {
            mode: parsed.data.deepResearch ? "deep" : "standard",
            unresolvedTerms: [],
        },
        warning: mappings.length === 0 ? { code: "NO_MATCHES", message: "No terminology candidates were found." } : null,
    });
}
