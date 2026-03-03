import { NextRequest, NextResponse } from 'next/server';
import { snowflakeAdapter, type SnowflakeCredentials } from '@/lib/adapters/snowflake';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json() as SnowflakeCredentials & {
            action: 'databases' | 'schemas' | 'tables' | 'describe';
            targetDatabase?: string;
            targetSchema?: string;
            targetTable?: string;
        };

        if (!body.account || !body.username || !body.password) {
            return NextResponse.json(
                { success: false, message: 'Missing credentials' },
                { status: 400 }
            );
        }

        const conn = await snowflakeAdapter.connect(body);

        try {
            switch (body.action) {
                case 'databases': {
                    const databases = await snowflakeAdapter.listDatabases(conn);
                    return NextResponse.json({ success: true, data: databases });
                }
                case 'schemas': {
                    if (!body.targetDatabase) {
                        return NextResponse.json({ success: false, message: 'targetDatabase required' }, { status: 400 });
                    }
                    const schemas = await snowflakeAdapter.listSchemas(conn, body.targetDatabase);
                    return NextResponse.json({ success: true, data: schemas });
                }
                case 'tables': {
                    if (!body.targetDatabase || !body.targetSchema) {
                        return NextResponse.json({ success: false, message: 'targetDatabase and targetSchema required' }, { status: 400 });
                    }
                    const tables = await snowflakeAdapter.listTables(conn, body.targetDatabase, body.targetSchema);
                    return NextResponse.json({ success: true, data: tables });
                }
                case 'describe': {
                    if (!body.targetDatabase || !body.targetSchema || !body.targetTable) {
                        return NextResponse.json({ success: false, message: 'targetDatabase, targetSchema, and targetTable required' }, { status: 400 });
                    }
                    const columns = await snowflakeAdapter.describeTable(conn, body.targetDatabase, body.targetSchema, body.targetTable);
                    return NextResponse.json({ success: true, data: columns });
                }
                default:
                    return NextResponse.json({ success: false, message: 'Invalid action' }, { status: 400 });
            }
        } finally {
            conn.destroy((err) => { if (err) console.error('Error closing connection:', err); });
        }
    } catch (e) {
        return NextResponse.json(
            { success: false, message: e instanceof Error ? e.message : 'Schema browse failed' },
            { status: 500 }
        );
    }
}
