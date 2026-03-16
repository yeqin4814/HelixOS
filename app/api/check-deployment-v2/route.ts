import { NextRequest, NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  return NextResponse.json({ 
    success: true, 
    deployment_v2: true,
    has_resend_key: !!process.env.RESEND_API_KEY,
    has_cron_secret: !!process.env.CRON_SECRET,
    now: new Date().toISOString()
  });
}
