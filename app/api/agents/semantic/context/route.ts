import { requireAuthenticated, requireRole } from '@/lib/api/route-security'
import {
    handleSemanticContextGet,
    handleSemanticContextPost,
} from '@/lib/agents/ecl/context-route'

/**
 * GET /api/agents/semantic/context
 * Legacy context-node access stays intact. The ECL scaffold uses
 * `view=governed-context` to expose the governed context resource.
 */
export async function GET(request: Request) {
  const authResult = await requireAuthenticated(request)
  if ('response' in authResult) return authResult.response

  return handleSemanticContextGet(request)
}

/**
 * POST /api/agents/semantic/context
 * Engineer or update a context node in the substrate
 */
export async function POST(request: Request) {
  const authResult = await requireRole(request, ['admin', 'operations_lead'])
  if ('response' in authResult) return authResult.response

  return handleSemanticContextPost(request)
}
