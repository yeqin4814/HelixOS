import { NextResponse } from 'next/server';
import { fetchClassificationTags, saveClassificationTag } from '@/packages/core/agents/src/semantic/data';
import { requireAuthenticated, requireRole } from '@/lib/api/route-security';

export async function GET(request: Request) {
    const authResult = await requireAuthenticated(request);
    if ("response" in authResult) return authResult.response;

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || undefined;

    try {
        const tags = await fetchClassificationTags(category);
        return NextResponse.json({ tags });
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch classification tags" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const authResult = await requireRole(request, ["admin", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const body = await request.json();
        await saveClassificationTag(body);
        return NextResponse.json({ status: "Classification tag saved" });
    } catch (error) {
        return NextResponse.json({ error: "Failed to save classification tag" }, { status: 500 });
    }
}
