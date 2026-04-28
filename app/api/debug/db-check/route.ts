
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
    try {
        const entities = await db.query("SELECT count(*) as count FROM entity_definitions");
        const fields = await db.query("SELECT count(*) as count FROM field_definitions");
        const nodes = await db.query("SELECT count(*) as count FROM context_nodes");
        const version = await db.query("SELECT * FROM metadata_versions ORDER BY timestamp DESC LIMIT 1");

        return NextResponse.json({
            status: "success",
            database: process.env.TURSO_DATABASE_URL ? "Remote (Turso)" : "Local (SQLite)",
            counts: {
                entities: (entities[0] as any).count,
                fields: (fields[0] as any).count,
                nodes: (nodes[0] as any).count
            },
            latestVersion: version[0] || null,
            env: {
                NODE_ENV: process.env.NODE_ENV,
                VERCEL: process.env.VERCEL || "false",
                DB_PATH: process.env.DB_PATH || "not set"
            }
        });
    } catch (error: any) {
        return NextResponse.json({
            status: "error",
            message: error.message,
            stack: error.stack
        }, { status: 500 });
    }
}
