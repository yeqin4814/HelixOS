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

        console.log("[EASL API] Fetching context nodes...");
        const nodes = await fetchContextNodes(type || undefined);
        console.log(`[EASL API] Success: ${nodes.length} nodes found.`);

        return NextResponse.json({ nodes }, {
            headers: {
                'X-Debug-Source': 'Turso-Remote',
                'X-Debug-Count': nodes.length.toString()
            }
        });
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error("[EASL API] Critical Failure:", message);

        return NextResponse.json({ 
            error: 'Failed to fetch context',
            details: message,
            timestamp: new Date().toISOString()
        }, { 
            status: 500,
            headers: { 'X-Debug-Error': 'true' }
        });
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
