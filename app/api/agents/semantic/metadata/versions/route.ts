import { NextResponse } from 'next/server';
import { fetchMetadataVersions, fetchLatestMetadataVersion } from '@/packages/core/agents/src/semantic/data';
import { requireAuthenticated } from '@/lib/api/route-security';

export async function GET(request: Request) {
    const authResult = await requireAuthenticated(request);
    if ("response" in authResult) return authResult.response;

    const { searchParams } = new URL(request.url);
    const targetId = searchParams.get('targetId');
    const latest = searchParams.get('latest') === 'true';

    try {
        if (latest) {
            const version = await fetchLatestMetadataVersion();
            return NextResponse.json({ version });
        }

        if (!targetId) {
            return NextResponse.json({ error: "Missing targetId" }, { status: 400 });
        }

        const versions = await fetchMetadataVersions(targetId);
        return NextResponse.json({ versions });
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch metadata versions" }, { status: 500 });
    }
}
