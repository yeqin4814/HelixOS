import { NextRequest, NextResponse } from 'next/server';
import { databricksAdapter, type DatabricksCredentials } from '@/lib/adapters/databricks';

/**
 * Databricks SQL Warehouse & Unity Catalog API
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { action, credentials, ...params } = body;

        if (!credentials?.host || !credentials?.token) {
            return NextResponse.json({ success: false, message: 'Invalid credentials' }, { status: 400 });
        }

        switch (action) {
            case 'test': {
                const result = await databricksAdapter.testConnection(credentials);
                return NextResponse.json(result);
            }
            case 'list-catalogs': {
                const catalogs = await databricksAdapter.listCatalogs(credentials);
                return NextResponse.json({ success: true, data: catalogs });
            }
            case 'list-schemas': {
                const { catalog } = params;
                const schemas = await databricksAdapter.listSchemas(credentials, catalog);
                return NextResponse.json({ success: true, data: schemas });
            }
            case 'list-tables': {
                const { catalog, schema } = params;
                const tables = await databricksAdapter.listTables(credentials, catalog, schema);
                return NextResponse.json({ success: true, data: tables });
            }
            default:
                return NextResponse.json({ success: false, message: 'Unknown action' }, { status: 400 });
        }
    } catch (e) {
        return NextResponse.json({
            success: false,
            message: e instanceof Error ? e.message : 'Databricks operation failed'
        }, { status: 500 });
    }
}
