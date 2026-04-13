/**
 * Debug API: Populate test data for notebook testing
 * Only available in development - use for testing purposes only
 * 
 * GET /api/debug/populate-notebook-test-data
 */

import { populateTestNotebookData } from "@/lib/actions/test/populate-test-data"

export async function GET(request: Request) {
  // Safety check: only allow in development
  if (process.env.NODE_ENV !== 'development') {
    return Response.json(
      { error: 'This endpoint is only available in development' },
      { status: 403 }
    )
  }

  try {
    const result = await populateTestNotebookData()
    return Response.json(result, { status: 200 })
  } catch (error: any) {
    console.error('[DEBUG_API] Error:', error)
    return Response.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
