import { NextResponse } from 'next/server';
import { fetchEntityDefinitions, saveEntityDefinition } from '@/packages/core/agents/src/semantic/data';
import { requireAuthenticated, requireRole } from '@/lib/api/route-security';

export async function GET(request: Request) {
    console.log("[EASL API] Request received. Demo Mode:", process.env.NEXT_PUBLIC_DEMO_MODE);
    const authResult = await requireAuthenticated(request);
    console.log("[EASL API] Auth Result:", "user" in authResult ? `User: ${authResult.user.id}` : `Error: ${authResult.response.status}`);
    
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
