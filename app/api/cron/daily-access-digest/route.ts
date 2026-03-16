import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  // 1. Verify Authorization
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  return NextResponse.json({ 
    success: true, 
    message: "Minimal test successful. Auth verified.",
    env: {
      has_resend_key: !!process.env.RESEND_API_KEY,
      has_cron_secret: !!process.env.CRON_SECRET,
      node_env: process.env.NODE_ENV
    }
  });
}
