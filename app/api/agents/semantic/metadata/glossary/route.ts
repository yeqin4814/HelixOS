import { NextResponse } from 'next/server';
import { fetchGlossaryTerms, saveGlossaryTerm } from '@/packages/core/agents/src/semantic/data';
import { requireAuthenticated, requireRole } from '@/lib/api/route-security';

export async function GET(request: Request) {
    const authResult = await requireAuthenticated(request);
    if ("response" in authResult) return authResult.response;

    const { searchParams } = new URL(request.url);
    const domain = searchParams.get('domain') || undefined;

    try {
        const terms = await fetchGlossaryTerms(domain);
        return NextResponse.json({ terms });
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch glossary terms" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const authResult = await requireRole(request, ["admin", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const body = await request.json();
        await saveGlossaryTerm(body);
        return NextResponse.json({ status: "Glossary term saved" });
    } catch (error) {
        return NextResponse.json({ error: "Failed to save glossary term" }, { status: 500 });
    }
}
