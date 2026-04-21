import { NextResponse } from 'next/server';
import { fetchEntityDefinitions, saveEntityDefinition } from '@/packages/core/agents/src/semantic/data';
import { requireAuthenticated, requireRole } from '@/lib/api/route-security';

export async function GET(request: Request) {
    const authResult = await requireAuthenticated(request);
    if ("response" in authResult) return authResult.response;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as any;

    try {
        const entities = await fetchEntityDefinitions(status);
        return NextResponse.json({ entities });
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch entity definitions" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const authResult = await requireRole(request, ["admin", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const body = await request.json();
        await saveEntityDefinition(body);
        return NextResponse.json({ status: "Entity definition saved" });
    } catch (error) {
        return NextResponse.json({ error: "Failed to save entity definition" }, { status: 500 });
    }
}
