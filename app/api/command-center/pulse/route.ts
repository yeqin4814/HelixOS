import { NextResponse } from 'next/server'
import { readPulse } from '@/lib/agents/command-center/pulse-store'

/**
 * GET /api/command-center/pulse
 *
 * Returns the current pulse from disk (or a `source: 'default'` zero-state
 * when no pulse has been written yet). No auth required — the pulse is a
 * non-sensitive aggregate. Reads are O(1) file system access.
 */
export async function GET(): Promise<NextResponse> {
  try {
    const pulse = await readPulse()
    return NextResponse.json(pulse, {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    })
  } catch (err) {
    return NextResponse.json(
      {
        error: 'Failed to read pulse',
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 500 },
    )
  }
}
