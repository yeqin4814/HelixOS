import { NextResponse } from 'next/server';
import { fetchFieldDefinitions, saveFieldDefinition } from '@/packages/core/agents/src/semantic/data';
import { requireAuthenticated, requireRole } from '@/lib/api/route-security';

export async function GET(request: Request) {
    const authResult = await requireAuthenticated(request);
    if ("response" in authResult) return authResult.response;

    const { searchParams } = new URL(request.url);
    const entityId = searchParams.get('entityId');

    if (!entityId) {
        return NextResponse.json({ error: "Missing entityId" }, { status: 400 });
    }

    try {
        const fields = await fetchFieldDefinitions(entityId);
        return NextResponse.json({ fields });
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch field definitions" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const authResult = await requireRole(request, ["admin", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const body = await request.json();
        await saveFieldDefinition(body);
        return NextResponse.json({ status: "Field definition saved" });
    } catch (error) {
        return NextResponse.json({ error: "Failed to save field definition" }, { status: 500 });
    }
}
