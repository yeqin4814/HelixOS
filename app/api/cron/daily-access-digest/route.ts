import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Resend } from "resend";
import { format } from "date-fns";

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  // 1. Verify Authorization (Vercel Cron security)
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    // 2. Fetch data directly via db to avoid repository overhead
    const rows = await db.query("SELECT * FROM public_access_requests ORDER BY timestamp DESC");
    
    // 3. Filter requests from the last 24 hours
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentRequests = rows.filter((req: any) => {
      const timestamp = new Date(req.timestamp);
      return timestamp >= twentyFourHoursAgo;
    });

    if (recentRequests.length === 0) {
      return NextResponse.json({ success: true, message: "No new requests" });
    }

    // 4. Dispatch Email via Resend
    const dateStr = format(new Date(), "MMMM do, yyyy");
    const { data, error: resendError } = await resend.emails.send({
      from: 'Helix OS <onboarding@resend.dev>',
      to: ['qin.ye@zs.com'],
      subject: `[Helix OS Test] Daily Access Requests Digest - ${dateStr}`,
      html: `<p>Test email for ${recentRequests.length} requests.</p>`,
    });

    if (resendError) {
      return NextResponse.json({ success: false, error: resendError.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, count: recentRequests.length, id: data?.id });

  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
