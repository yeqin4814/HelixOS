import { NextResponse } from "next/server";

import { requireAuthenticated } from "@/lib/api/route-security";
import { resolveWorkspaceIdFromAuthUser } from "@/lib/api/workspace-resolution";
import { listCohortIntentArtifacts } from "@/lib/server/cohort-library-intent";

const USER_FACING_SLO_TIER = "critical";

function withSloTier(response: NextResponse): NextResponse {
    response.headers.set("X-SLO-Tier", USER_FACING_SLO_TIER);
    return response;
}

export async function GET(request: Request) {
    const auth = await requireAuthenticated(request);
    if ("response" in auth) return withSloTier(auth.response);

    const workspaceId = resolveWorkspaceIdFromAuthUser(auth.user || {});
    const { searchParams } = new URL(request.url);
    const limitRaw = Number(searchParams.get("limit") || "30");
    const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 200) : 30;

    const artifacts = await listCohortIntentArtifacts({ workspaceId, limit });

    return withSloTier(NextResponse.json({
        success: true,
        data: artifacts,
    }));
}
