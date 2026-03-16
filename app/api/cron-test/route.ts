import { NextRequest, NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ 
    success: true, 
    message: "Isolation test route with auth successful",
    env_check: {
      has_cron_secret: !!process.env.CRON_SECRET,
      has_resend_key: !!process.env.RESEND_API_KEY
    }
  });
}
