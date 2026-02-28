import { NextResponse } from 'next/server';
import { fetchClassificationTags, saveClassificationTag } from '@/lib/agents/semantic/data';

export async function GET(request: Request) {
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
    try {
        const body = await request.json();
        await saveClassificationTag(body);
        return NextResponse.json({ status: "Classification tag saved" });
    } catch (error) {
        return NextResponse.json({ error: "Failed to save classification tag" }, { status: 500 });
    }
}
