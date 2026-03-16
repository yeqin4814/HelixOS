import { NextRequest, NextResponse } from "next/server";
import { SQLitePublicAccessRepository } from "@/lib/adapters/repositories/sqlite-public-access-repository";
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
    const repository = new SQLitePublicAccessRepository();
    const allRequests = await repository.findAll();

    // 2. Filter requests from the last 24 hours
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentRequests = allRequests.filter(req => {
      const timestamp = new Date(req.timestamp);
      return timestamp >= twentyFourHoursAgo;
    });

    if (recentRequests.length === 0) {
      console.log("[CRON] No new access requests in the last 24 hours. Skipping email.");
      return NextResponse.json({ success: true, message: "No new requests" });
    }

    // 3. Format email body
    const dateStr = format(new Date(), "MMMM do, yyyy");
    const reportContent = recentRequests.map(req => (
      `• ${req.name} (${req.email}) - ${format(new Date(req.timestamp), "HH:mm EST")}`
    )).join('\n');

    const emailHtml = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #0f172a; border-bottom: 2px solid #3b82f6; padding-bottom: 10px;">Helix OS: Daily Access Digest</h2>
        <p style="color: #475569;">Summary for <strong>${dateStr}</strong></p>
        
        <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0;">
          <h3 style="margin-top: 0; font-size: 16px; color: #1e293b;">New Requests (${recentRequests.length}):</h3>
          <pre style="white-space: pre-wrap; color: #334155; font-size: 14px; line-height: 1.6;">${reportContent}</pre>
        </div>
        
        <p style="font-size: 12px; color: #94a3b8; margin-top: 30px;">
          This is an automated system report. View details at <a href="https://helix-os.vercel.app/access_request">Administrative Dashboard</a>.
        </p>
      </div>
    `;

    // 4. Dispatch Email via Resend
    const { data, error: resendError } = await resend.emails.send({
      from: 'Helix OS <onboarding@resend.dev>', // Use fallback for unverified domains
      to: ['qin.ye@zs.com'],
      subject: `[Helix OS] Daily Access Requests Digest - ${dateStr}`,
      html: emailHtml,
    });

    if (resendError) {
      console.error("[CRON] Resend error:", resendError);
      return NextResponse.json({ success: false, error: resendError.message, details: resendError }, { status: 400 });
    }

    console.log(`[CRON] Successfully dispatched daily digest via Resend. ID: ${data?.id}`);
    return NextResponse.json({ success: true, count: recentRequests.length, messageId: data?.id });

  } catch (error: any) {
    console.error("[CRON] Daily digest failed with Exception:", error);
    return NextResponse.json({ 
      success: false, 
      error: error.message || 'Internal Server Error',
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}
