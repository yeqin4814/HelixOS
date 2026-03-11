import { NextRequest, NextResponse } from 'next/server';
import { athenaAdapter, type AthenaCredentials } from '@/lib/adapters/athena';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json() as AthenaCredentials;

        if (!body.baseUrl) {
            return NextResponse.json(
                { success: false, message: 'Missing required field: baseUrl' },
                { status: 400 }
            );
        }

        const result = await athenaAdapter.testConnection(body);
        return NextResponse.json(result);
    } catch (e) {
        return NextResponse.json(
            { success: false, message: e instanceof Error ? e.message : 'Connection test failed' },
            { status: 500 }
        );
    }
}
