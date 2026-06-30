import { beforeEach, describe, expect, it, vi } from 'vitest'

const buildGovernedContextResource = vi.fn()

vi.mock('../../../lib/agents/ecl/context-resource', () => ({
  buildGovernedContextResource: (...args: any[]) => buildGovernedContextResource(...args),
}))

import { handleSemanticMcpGet, handleSemanticMcpPost } from '../../../lib/agents/ecl/mcp-server'

describe('semantic MCP server', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    buildGovernedContextResource.mockResolvedValue({
      kind: 'governed-context',
      scope: { zone: 'Governance', ontologyStandard: 'CDISC' },
      generatedAt: '2026-06-29T00:00:00.000Z',
      semanticModels: [],
      ontology: { availableObjects: [], availableActions: [] },
      policyApplicability: {
        verdict: 'Certified',
        canServeAtInference: true,
        endorsementStatus: 'Certified',
        requiredPermissions: [],
        rationale: 'Semantic models are certified for inference-time context serving.',
      },
    })
  })

  it('returns a session id on GET handshake', async () => {
    const response = await handleSemanticMcpGet(
      new Request('http://localhost/api/agents/semantic/mcp', {
        headers: { Accept: 'text/event-stream' },
      })
    )

    expect(response.status).toBe(200)
    expect(response.headers.get('mcp-session-id')).toBeTruthy()
    expect(response.headers.get('content-type')).toContain('text/event-stream')
  })

  it('returns the governed context tool in tools/list', async () => {
    const response = await handleSemanticMcpPost(
      new Request('http://localhost/api/agents/semantic/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'tools/list',
          id: 1,
        }),
      })
    )

    expect(response.status).toBe(200)
    const payload = await response.json()
    expect(payload.result.tools.map((tool: any) => tool.name)).toContain('get_governed_context')
  })

  it('returns a governed context payload from tools/call', async () => {
    const response = await handleSemanticMcpPost(
      new Request('http://localhost/api/agents/semantic/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'tools/call',
          params: {
            name: 'get_governed_context',
            arguments: { zone: 'Governance', ontologyStandard: 'CDISC' },
          },
          id: 2,
        }),
      })
    )

    expect(response.status).toBe(200)
    const payload = await response.json()
    expect(payload.result.content[0].text).toContain('governed-context')
    expect(buildGovernedContextResource).toHaveBeenCalledWith({
      zone: 'Governance',
      ontologyStandard: 'CDISC',
    })
  })

  it('returns invalid params for unsupported governed context zones', async () => {
    const response = await handleSemanticMcpPost(
      new Request('http://localhost/api/agents/semantic/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'tools/call',
          params: {
            name: 'get_governed_context',
            arguments: { zone: 'NotARealZone' },
          },
          id: 3,
        }),
      })
    )

    expect(response.status).toBe(400)
    expect(buildGovernedContextResource).not.toHaveBeenCalled()

    const payload = await response.json()
    expect(payload.error).toEqual({
      code: -32602,
      message: 'Invalid zone for get_governed_context.',
    })
  })

  it('returns JSON-RPC internal error when governed context build fails', async () => {
    buildGovernedContextResource.mockRejectedValueOnce(new Error('semantic backend offline'))

    const response = await handleSemanticMcpPost(
      new Request('http://localhost/api/agents/semantic/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'tools/call',
          params: {
            name: 'get_governed_context',
            arguments: { zone: 'Governance' },
          },
          id: 4,
        }),
      })
    )

    expect(response.status).toBe(400)

    const payload = await response.json()
    expect(payload.error).toEqual({
      code: -32603,
      message: 'semantic backend offline',
    })
  })
})
