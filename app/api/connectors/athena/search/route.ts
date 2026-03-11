import { NextRequest, NextResponse } from 'next/server';
import { athenaAdapter, type AthenaCredentials } from '@/lib/adapters/athena';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json() as { credentials: AthenaCredentials; query: string };

        if (!body.credentials?.baseUrl || !body.query) {
            return NextResponse.json(
                { success: false, message: 'Missing required fields: credentials.baseUrl, query' },
                { status: 400 }
            );
        }

        const results = await athenaAdapter.search(body.credentials, body.query);
        return NextResponse.json({
            success: true,
            data: results
        });
    } catch (e) {
        return NextResponse.json(
            { success: false, message: e instanceof Error ? e.message : 'Search failed' },
            { status: 500 }
        );
    }
}
