import { NextRequest, NextResponse } from 'next/server';
import { snowflakeAdapter, type SnowflakeCredentials } from '@/lib/adapters/snowflake';

const MAX_ROWS = 500;

export async function POST(req: NextRequest) {
    try {
        const body = await req.json() as SnowflakeCredentials & {
            sql: string;
            maxRows?: number;
        };

        if (!body.account || !body.username || !body.password) {
            return NextResponse.json(
                { success: false, message: 'Missing credentials' },
                { status: 400 }
            );
        }

        if (!body.sql || body.sql.trim().length === 0) {
            return NextResponse.json(
                { success: false, message: 'SQL query is required' },
                { status: 400 }
            );
        }

        // Safety: Block destructive statements
        const normalized = body.sql.trim().toUpperCase();
        const destructive = ['DROP', 'DELETE', 'TRUNCATE', 'ALTER', 'INSERT', 'UPDATE', 'CREATE', 'GRANT', 'REVOKE'];
        if (destructive.some(cmd => normalized.startsWith(cmd))) {
            return NextResponse.json(
                { success: false, message: 'Only SELECT queries are allowed through this connector' },
                { status: 403 }
            );
        }

        const rowLimit = Math.min(body.maxRows || 100, MAX_ROWS);
        const conn = await snowflakeAdapter.connect(body);

        try {
            const result = await snowflakeAdapter.executeQuery(conn, body.sql, rowLimit);
            return NextResponse.json({ success: true, data: result });
        } finally {
            conn.destroy((err) => { if (err) console.error('Error closing connection:', err); });
        }
    } catch (e) {
        return NextResponse.json(
            { success: false, message: e instanceof Error ? e.message : 'Query execution failed' },
            { status: 500 }
        );
    }
}
