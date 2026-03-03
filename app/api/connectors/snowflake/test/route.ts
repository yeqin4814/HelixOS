import { NextRequest, NextResponse } from 'next/server';
import { snowflakeAdapter, type SnowflakeCredentials } from '@/lib/adapters/snowflake';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json() as SnowflakeCredentials;

        if (!body.account || !body.username || !body.password) {
            return NextResponse.json(
                { success: false, message: 'Missing required fields: account, username, password' },
                { status: 400 }
            );
        }

        const result = await snowflakeAdapter.testConnection(body);
        return NextResponse.json(result);
    } catch (e) {
        return NextResponse.json(
            { success: false, message: e instanceof Error ? e.message : 'Connection test failed' },
            { status: 500 }
        );
    }
}
