import { NextResponse } from 'next/server';
import { fetchDataQualityRules, saveDataQualityRule } from '@/packages/core/agents/src/semantic/data';
import { requireAuthenticated, requireRole } from '@/lib/api/route-security';

export async function GET(request: Request) {
    const authResult = await requireAuthenticated(request);
    if ("response" in authResult) return authResult.response;

    const { searchParams } = new URL(request.url);
    const entityId = searchParams.get('entityId') || undefined;

    try {
        const rules = await fetchDataQualityRules(entityId);
        return NextResponse.json({ rules });
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch quality rules" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const authResult = await requireRole(request, ["admin", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const body = await request.json();
        await saveDataQualityRule(body);
        return NextResponse.json({ status: "Quality rule saved" });
    } catch (error) {
        return NextResponse.json({ error: "Failed to save quality rule" }, { status: 500 });
    }
}
