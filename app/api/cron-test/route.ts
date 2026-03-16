import { NextRequest, NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  // 1. Verify Authorization
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const dateStr = new Date().toLocaleDateString("en-US", { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });

    const emailHtml = `<p>Helix OS Native Fetch Test for ${dateStr}</p>`;

    // 2. Dispatch Email via Native Fetch
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Helix OS <onboarding@resend.dev>',
        to: ['qin.ye@zs.com'],
        subject: `[Helix OS Native Test] Daily Access Requests Digest - ${dateStr}`,
        html: emailHtml,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json({ success: false, error: data.message || "Resend API Error", details: data }, { status: response.status });
    }

    return NextResponse.json({ success: true, message: "Native fetch email sent!", id: data.id });

  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
