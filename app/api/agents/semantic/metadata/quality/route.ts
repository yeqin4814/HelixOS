import { NextResponse } from 'next/server';
import { fetchDataQualityRules, saveDataQualityRule } from '@/lib/agents/semantic/data';

export async function GET(request: Request) {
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
    try {
        const body = await request.json();
        await saveDataQualityRule(body);
        return NextResponse.json({ status: "Quality rule saved" });
    } catch (error) {
        return NextResponse.json({ error: "Failed to save quality rule" }, { status: 500 });
    }
}
