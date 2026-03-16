import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Resend } from "resend";
import { format } from "date-fns";

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  // 1. Verify Authorization
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    // 2. SKIP DB for isolation test
    // 3. Format email body
    const dateStr = format(new Date(), "MMMM do, yyyy");
    const emailHtml = `<p>Helix OS Static Isolation Test for ${dateStr}</p>`;

    // 4. Dispatch Email via Resend
    const { data, error: resendError } = await resend.emails.send({
      from: 'Helix OS <onboarding@resend.dev>',
      to: ['qin.ye@zs.com'],
      subject: `[Helix OS Static Test] Daily Access Requests Digest - ${dateStr}`,
      html: emailHtml,
    });

    if (resendError) {
      return NextResponse.json({ success: false, error: resendError.message, details: resendError }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: "Static email sent!", id: data?.id });

  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
