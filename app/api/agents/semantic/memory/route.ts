import { NextResponse } from 'next/server';
import { getMemories, commitMemoryFragment } from '@/packages/core/agents/src/semantic/data';
import { MemoryFragment } from '@/lib/domain/semantic-types';
import { requireAuthenticated, requireRole } from '@/lib/api/route-security';

/**
 * GET /api/agents/semantic/memory
 * Retrieves the full agentic memory stack from LibSQL (Shared, Episodic, LTM)
 */
export async function GET(request: Request) {
    const authResult = await requireAuthenticated(request);
    if ("response" in authResult) return authResult.response;

    try {
        const { searchParams } = new URL(request.url);
        const tier = searchParams.get('tier') as any;
        const agentId = searchParams.get('agentId') || undefined;

        // If no tier is specified, we'll fetch across common tiers or just 'Shared' as default
        const memories = await getMemories(tier || 'Shared', agentId);

        return NextResponse.json({ memories });
    } catch (error) {
        console.error('Failed to fetch memory fragments:', error);
        return NextResponse.json({ error: 'Failed to fetch memory' }, { status: 500 });
    }
}

/**
 * POST /api/agents/semantic/memory
 * Commits a new memory fragment to the permanent substrate
 */
export async function POST(request: Request) {
    const authResult = await requireRole(request, ["admin", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const body = await request.json();
        const fragment: MemoryFragment = {
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            ...body
        };

        await commitMemoryFragment(fragment);

        return NextResponse.json({ success: true, id: fragment.id });
    } catch (error) {
        console.error('Failed to commit memory fragment:', error);
        return NextResponse.json({ error: 'Failed to commit memory' }, { status: 500 });
    }
}
