import { buildGovernedContextResource } from './context-resource'
import { NextResponse } from 'next/server'

type JsonRpcRequest = {
  jsonrpc?: string
  method?: string
  params?: {
    name?: string
    arguments?: Record<string, unknown>
  }
  id?: number | string | null
}

type JsonRpcResponse = {
  jsonrpc: '2.0'
  id: number | string | null
  result?: Record<string, unknown>
  error?: {
    code: number
    message: string
  }
}

const SESSION_HEADER = 'mcp-session-id'

const semanticMcpTools = [
  {
    name: 'get_governed_context',
    description:
      'Returns the governed context resource for a functional zone. Use this when an agent needs certified semantic models, ontology objects, and policy applicability together. Do not use for raw context-node maintenance; this is the inference-time serving path.',
    inputSchema: {
      type: 'object',
      properties: {
        zone: {
          type: 'string',
          description: 'Functional zone to scope the ontology context, such as Governance, Marketplace, or Global.',
          enum: ['Global', 'Clinical Operations', 'Evidence Generation', 'Marketplace', 'Partnership', 'Governance', 'Quality', 'AI Platform'],
        },
        ontologyStandard: {
          type: 'string',
          description: 'Optional ontology standard filter for semantic models, such as CDISC or SNOMED.',
        },
      },
      required: ['zone'],
      additionalProperties: false,
    },
  },
] as const

function buildSessionHeaders(sessionId: string) {
  return {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
    [SESSION_HEADER]: sessionId,
    'session-id': sessionId,
  }
}

function jsonRpcError(id: JsonRpcRequest['id'], code: number, message: string): NextResponse {
  const body: JsonRpcResponse = {
    jsonrpc: '2.0',
    id: id ?? null,
    error: { code, message },
  }

  return NextResponse.json(body, { status: 400 })
}

function jsonRpcSuccess(id: JsonRpcRequest['id'], result: Record<string, unknown>): NextResponse {
  const body: JsonRpcResponse = {
    jsonrpc: '2.0',
    id: id ?? null,
    result,
  }

  return NextResponse.json(body)
}

function normalizeZone(zone: unknown): 'Global' | 'Clinical Operations' | 'Evidence Generation' | 'Marketplace' | 'Partnership' | 'Governance' | 'Quality' | 'AI Platform' | null {
  const allowed = new Set(semanticMcpTools[0].inputSchema.properties.zone.enum)
  if (typeof zone === 'string' && allowed.has(zone as any)) {
    return zone as any
  }
  return null
}

async function callGovernedContextTool(args: Record<string, unknown>, id: JsonRpcRequest['id']) {
  const zone = normalizeZone(args.zone)
  if (!zone) {
    return jsonRpcError(id ?? null, -32602, 'Invalid zone for get_governed_context.')
  }

  try {
    const resource = await buildGovernedContextResource({
      zone: zone as any,
      ontologyStandard: typeof args.ontologyStandard === 'string' ? args.ontologyStandard as any : undefined,
    })

    return jsonRpcSuccess(id ?? null, {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ data: resource }),
        },
      ],
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to build governed context.'
    return jsonRpcError(id ?? null, -32603, message)
  }
}

export async function handleSemanticMcpGet(request: Request): Promise<NextResponse> {
  void request
  const sessionId = `ecl-${crypto.randomUUID()}`
  return new NextResponse(null, {
    status: 200,
    headers: buildSessionHeaders(sessionId),
  })
}

export async function handleSemanticMcpPost(request: Request): Promise<NextResponse> {
  let body: JsonRpcRequest | null = null
  try {
    body = await request.json()
  } catch {
    return jsonRpcError(null, -32700, 'Invalid JSON in MCP request body.')
  }

  if (!body || body.jsonrpc !== '2.0' || typeof body.method !== 'string') {
    return jsonRpcError(body?.id ?? null, -32600, 'Invalid MCP JSON-RPC request.')
  }

  if (body.method === 'tools/list') {
    return jsonRpcSuccess(body.id ?? null, { tools: semanticMcpTools })
  }

  if (body.method === 'tools/call') {
    const toolName = body.params?.name
    const args = body.params?.arguments ?? {}

    if (toolName === 'get_governed_context') {
      return callGovernedContextTool(args, body.id ?? null)
    }

    return jsonRpcError(body.id ?? null, -32601, `Unknown semantic MCP tool: ${String(toolName)}`)
  }

  if (body.method === 'initialize') {
    return jsonRpcSuccess(body.id ?? null, {
      protocolVersion: '2024-11-05',
      serverInfo: {
        name: 'helix-semantic-context',
        version: '0.1.0',
      },
      capabilities: {
        tools: {},
      },
    })
  }

  return jsonRpcError(body.id ?? null, -32601, `Unsupported MCP method: ${body.method}`)
}

export const SEMANTIC_MCP_TOOLS = semanticMcpTools