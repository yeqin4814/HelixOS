import { handleSemanticMcpGet, handleSemanticMcpPost } from '@/lib/agents/ecl/mcp-server'
import { requireAuthenticated } from '@/lib/api/route-security'

export async function GET(request: Request) {
  const authResult = await requireAuthenticated(request)
  if ('response' in authResult) return authResult.response

  return handleSemanticMcpGet(request)
}

export async function POST(request: Request) {
  const authResult = await requireAuthenticated(request)
  if ('response' in authResult) return authResult.response

  return handleSemanticMcpPost(request)
}