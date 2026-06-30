import { beforeEach, describe, expect, it, vi } from 'vitest'

const { requireAuthenticatedMock, handleSemanticMcpGetMock, handleSemanticMcpPostMock } = vi.hoisted(() => ({
  requireAuthenticatedMock: vi.fn(),
  handleSemanticMcpGetMock: vi.fn(),
  handleSemanticMcpPostMock: vi.fn(),
}))

vi.mock('@/lib/api/route-security', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api/route-security')>('@/lib/api/route-security')
  return {
    ...actual,
    requireAuthenticated: requireAuthenticatedMock,
  }
})

vi.mock('@/lib/agents/ecl/mcp-server', () => ({
  handleSemanticMcpGet: (...args: any[]) => handleSemanticMcpGetMock(...args),
  handleSemanticMcpPost: (...args: any[]) => handleSemanticMcpPostMock(...args),
}))

import { GET, POST } from '@/app/api/agents/semantic/mcp/route'

describe('semantic MCP route auth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('blocks unauthenticated GET requests', async () => {
    requireAuthenticatedMock.mockResolvedValue({
      response: Response.json({ error: 'Authentication required' }, { status: 401 }),
    })

    const response = await GET(new Request('http://localhost/api/agents/semantic/mcp'))

    expect(response.status).toBe(401)
    expect(handleSemanticMcpGetMock).not.toHaveBeenCalled()
  })

  it('blocks unauthenticated POST requests', async () => {
    requireAuthenticatedMock.mockResolvedValue({
      response: Response.json({ error: 'Authentication required' }, { status: 401 }),
    })

    const response = await POST(
      new Request('http://localhost/api/agents/semantic/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', method: 'tools/list', id: 1 }),
      })
    )

    expect(response.status).toBe(401)
    expect(handleSemanticMcpPostMock).not.toHaveBeenCalled()
  })

  it('forwards authenticated GET requests to the MCP handler', async () => {
    requireAuthenticatedMock.mockResolvedValue({ user: { id: 'u-1', role: 'pv_admin' } })
    handleSemanticMcpGetMock.mockResolvedValue(new Response(null, { status: 200 }))

    const request = new Request('http://localhost/api/agents/semantic/mcp')
    const response = await GET(request)

    expect(response.status).toBe(200)
    expect(handleSemanticMcpGetMock).toHaveBeenCalledWith(request)
  })
})