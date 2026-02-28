import { NextResponse } from 'next/server';
import { fetchEntityDefinitions, saveEntityDefinition } from '@/lib/agents/semantic/data';

export async function GET(request: Request) {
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
    try {
        const body = await request.json();
        await saveEntityDefinition(body);
        return NextResponse.json({ status: "Entity definition saved" });
    } catch (error) {
        return NextResponse.json({ error: "Failed to save entity definition" }, { status: 500 });
    }
}
