import { NextResponse } from 'next/server';
import { fetchFieldDefinitions, saveFieldDefinition } from '@/lib/agents/semantic/data';

export async function GET(request: Request) {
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
    try {
        const body = await request.json();
        await saveFieldDefinition(body);
        return NextResponse.json({ status: "Field definition saved" });
    } catch (error) {
        return NextResponse.json({ error: "Failed to save field definition" }, { status: 500 });
    }
}
