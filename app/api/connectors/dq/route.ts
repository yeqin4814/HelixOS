import { NextRequest, NextResponse } from 'next/server';
import { dqAdapter, type DQRunRequest } from '@/lib/adapters/data-quality';

/**
 * Data Quality Management API
 * Unified interface for triggering and retrieving DQ checks
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { action, ...params } = body;

        switch (action) {
            case 'trigger': {
                const request = params as DQRunRequest;
                if (!request.assetId || !request.system) {
                    return NextResponse.json({ success: false, message: 'assetId and system required' }, { status: 400 });
                }
                const result = await dqAdapter.triggerRun(request);
                return NextResponse.json({ success: true, data: result });
            }
            case 'get-history': {
                const { assetId } = params;
                if (!assetId) {
                    return NextResponse.json({ success: false, message: 'assetId required' }, { status: 400 });
                }
                const history = await dqAdapter.getHistory(assetId);
                return NextResponse.json({ success: true, data: history });
            }
            default:
                return NextResponse.json({ success: false, message: 'Unknown action' }, { status: 400 });
        }
    } catch (e) {
        return NextResponse.json({
            success: false,
            message: e instanceof Error ? e.message : 'DQ operation failed'
        }, { status: 500 });
    }
}
