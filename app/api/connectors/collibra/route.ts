import { NextRequest, NextResponse } from 'next/server';
import { collibraAdapter, type CollibraCredentials } from '@/lib/adapters/collibra';

/**
 * Collibra Connector API
 * Supports metadata sync, search, and domain discovery
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { action, credentials, ...params } = body;

        if (!credentials?.baseUrl || !credentials?.apiKey) {
            return NextResponse.json({ success: false, message: 'Invalid credentials' }, { status: 400 });
        }

        switch (action) {
            case 'test': {
                const result = await collibraAdapter.testConnection(credentials);
                return NextResponse.json(result);
            }
            case 'list-domains': {
                const domains = await collibraAdapter.listDomains(credentials);
                return NextResponse.json({ success: true, data: domains });
            }
            case 'search': {
                const { query } = params;
                const assets = await collibraAdapter.searchAssets(credentials, query);
                return NextResponse.json({ success: true, data: assets });
            }
            case 'get-details': {
                const { assetId } = params;
                const asset = await collibraAdapter.getAssetDetails(credentials, assetId);
                return NextResponse.json({ success: true, data: asset });
            }
            default:
                return NextResponse.json({ success: false, message: 'Unknown action' }, { status: 400 });
        }
    } catch (e) {
        return NextResponse.json({
            success: false,
            message: e instanceof Error ? e.message : 'Collibra operation failed'
        }, { status: 500 });
    }
}
