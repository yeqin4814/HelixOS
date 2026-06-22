import { NextResponse } from "next/server"
import { readQualityPulse } from "@/lib/agents/quality/pulse-store"

/**
 * GET /api/quality/pulse
 *
 * Returns the current quality pulse from disk (or a `source: 'default'`
 * zero-state when no pulse has been written yet). No auth required — the pulse
 * is a non-sensitive aggregate. Reads are O(1) file system access.
 */
export async function GET(): Promise<NextResponse> {
  try {
    const pulse = await readQualityPulse()
    return NextResponse.json(pulse, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    })
  } catch (err) {
    return NextResponse.json(
      {
        error: "Failed to read quality pulse",
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    )
  }
}
