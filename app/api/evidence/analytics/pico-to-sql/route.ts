import { NextRequest, NextResponse } from 'next/server';
import { translatePicoToSql, validateSqlIntegrity } from '@/lib/evidence-center/pico-to-sql-engine';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { pico, dialect } = body;

        if (!pico) {
            return NextResponse.json({ error: 'PICO design is required' }, { status: 400 });
        }

        // 1. Translate PICO to SQL
        const result = await translatePicoToSql(pico, dialect);

        // 2. Validate SQL Integrity
        const validation = await validateSqlIntegrity(result.sql);

        return NextResponse.json({
            ...result,
            validation
        });
    } catch (error: any) {
        console.error('[API-PICO-TO-SQL] Error:', error);
        return NextResponse.json({ 
            error: 'Failed to translate study design', 
            details: error.message 
        }, { status: 500 });
    }
}
