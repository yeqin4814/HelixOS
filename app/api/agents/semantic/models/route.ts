import { NextResponse } from 'next/server';
import { fetchSemanticModels, saveSemanticModel } from '@/packages/core/agents/src/semantic/data';
import { SemanticModel } from '@/lib/domain/semantic-types';
import { requireAuthenticated, requireRole } from '@/lib/api/route-security';

/**
 * GET /api/agents/semantic/models
 * Retrieves the codified business rules and ontology mappings (HDO/IMO)
 */
export async function GET(request: Request) {
    const authResult = await requireAuthenticated(request);
    if ("response" in authResult) return authResult.response;

    try {
        const { searchParams } = new URL(request.url);
        const ontologyStandard = searchParams.get('ontologyStandard') || undefined;

        const models = await fetchSemanticModels(ontologyStandard);

        return NextResponse.json({ models });
    } catch (error) {
        console.error('Failed to fetch semantic models:', error);
        return NextResponse.json({ error: 'Failed to fetch models' }, { status: 500 });
    }
}

/**
 * POST /api/agents/semantic/models
 * Certify or update a codified logic definition
 */
export async function POST(request: Request) {
    const authResult = await requireRole(request, ["admin", "operations_lead"]);
    if ("response" in authResult) return authResult.response;

    try {
        const body = await request.json();
        const model: SemanticModel = {
            id: body.id || crypto.randomUUID(),
            certificationStatus: body.certificationStatus || 'Draft',
            ...body
        };

        await saveSemanticModel(model);

        return NextResponse.json({ success: true, id: model.id });
    } catch (error) {
        console.error('Failed to save semantic model:', error);
        return NextResponse.json({ error: 'Failed to save model' }, { status: 500 });
    }
}
