import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  // 1. Verify Authorization
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  // Check for RESEND_API_KEY
  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ success: false, error: "RESEND_API_KEY is missing" }, { status: 500 });
  }

  try {
    // 2. Fetch data directly via db
    const rows = await db.query("SELECT * FROM public_access_requests ORDER BY timestamp DESC");
    
    // 3. Filter requests from the last 24 hours
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentRequests = rows.filter((req: any) => {
      const timestamp = new Date(req.timestamp);
      return timestamp >= twentyFourHoursAgo;
    });

    if (recentRequests.length === 0) {
      return NextResponse.json({ success: true, message: "No new requests in the last 24 hours" });
    }

    // 4. Format email body
    const now = new Date();
    const dateStr = now.toLocaleDateString("en-US", { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });

    const reportContentString = recentRequests.map((req: any) => {
      const reqDate = new Date(req.timestamp);
      const timeStr = reqDate.toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit', hour12: true });
      return `• ${req.name} (${req.email}) - ${timeStr} EST`;
    }).join('\n');

    const emailHtml = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #0f172a; border-bottom: 2px solid #3b82f6; padding-bottom: 10px;">Helix OS: Daily Access Digest</h2>
        <p style="color: #475569;">Summary for <strong>${dateStr}</strong></p>
        
        <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0;">
          <h3 style="margin-top: 0; font-size: 16px; color: #1e293b;">New Requests (${recentRequests.length}):</h3>
          <pre style="white-space: pre-wrap; color: #334155; font-size: 14px; line-height: 1.6; font-family: inherit;">${reportContentString}</pre>
        </div>
        
        <p style="font-size: 12px; color: #94a3b8; margin-top: 30px;">
          This is an automated system report. View details at <a href="https://helix-os.vercel.app/access_request">Administrative Dashboard</a>.
        </p>
      </div>
    `;

    // 5. Dispatch Email via Native Fetch to ensure stability
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Helix OS <onboarding@resend.dev>',
        to: ['yeqin4814@gmail.com'],
        subject: `[Helix OS] Daily Access Requests Digest - ${dateStr}`,
        html: emailHtml,
      }),
    });

    const resendData = await response.json();

    if (!response.ok) {
      console.error('Resend API Error:', resendData);
      return NextResponse.json({ 
        success: false, 
        error: resendData.message || "Resend API Error", 
        details: resendData 
      }, { status: response.status });
    }

    return NextResponse.json({ 
      success: true, 
      count: recentRequests.length, 
      id: resendData.id 
    });

  } catch (error: any) {
    console.error('Cron Execution Error:', error);
    return NextResponse.json({ 
      success: false, 
      error: error.message || "Internal Server Error" 
    }, { status: 500 });
  }
}
