import { NextResponse } from 'next/server';
import { fetchContextNodes, saveContextNode } from '@/packages/core/agents/src/semantic/data';
import { ContextNode } from '@/lib/domain/semantic-types';
import { requireAuthenticated, requireRole } from '@/lib/api/route-security';

/**
 * GET /api/agents/semantic/context
 * Retrieves the high-stakes cognitive substrate (Collections, Teams, Themes)
 */
export async function GET(request: Request) {
    const authResult = await requireAuthenticated(request);
    if ("response" in authResult) return authResult.response;

    try {
        const { searchParams } = new URL(request.url);
        const type = searchParams.get('type') as any;

        const nodes = await fetchContextNodes(type || undefined);

        return NextResponse.json({ nodes });
    } catch (error) {
        console.error('Failed to fetch context nodes:', error);
        return NextResponse.json({ error: 'Failed to fetch context' }, { status: 500 });
    }
}

/**
 * POST /api/agents/semantic/context
 * Engineer or update a context node in the substrate
 */
export async function POST(request: Request) {
    const authResult = await requireRole(request, ["admin", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const body = await request.json();
        const node: ContextNode = {
            id: body.id || crypto.randomUUID(),
            updated_at: new Date().toISOString(),
            ...body
        };

        await saveContextNode(node);

        return NextResponse.json({ success: true, id: node.id });
    } catch (error) {
        console.error('Failed to save context node:', error);
        return NextResponse.json({ error: 'Failed to save context' }, { status: 500 });
    }
}
