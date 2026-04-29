import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
    try {
        const start = Date.now();
        const res = await db.query("SELECT 1 as ping");
        const end = Date.now();
        
        const dns = await new Promise((resolve) => {
            import('dns').then(d => {
                d.lookup('helixdb-yeqin4814.aws-us-east-1.turso.io', (err, address) => {
                    resolve(err ? `Error: ${err.message}` : address);
                });
            });
        });
        
        return NextResponse.json({
            status: "success",
            dns,
            ping: res[0],
            duration: `${end - start}ms`,
            db_type: process.env.TURSO_DATABASE_URL ? "Remote (Turso)" : "Local (SQLite)"
        });
    } catch (error) {
        return NextResponse.json({
            status: "error",
            message: (error as Error).message,
            stack: (error as Error).stack,
            env_url_set: !!process.env.TURSO_DATABASE_URL,
            env_token_set: !!process.env.TURSO_AUTH_TOKEN
        }, { status: 500 });
    }
}
