import { buildGovernedContextResource } from './context-resource'
import { fetchContextNodes, saveContextNode } from '@/packages/core/agents/src/semantic/data'
import type { ContextNode, OntologyStandard } from '@/lib/domain/semantic-types'
import { NextResponse } from 'next/server'
import { jsonBadRequest, jsonServerError } from '@/lib/api/response-helpers'

type GovernedZone =
  | 'Global'
  | 'Clinical Operations'
  | 'Evidence Generation'
  | 'Marketplace'
  | 'Partnership'
  | 'Governance'
  | 'Quality'
  | 'AI Platform'

const ALLOWED_ZONES = new Set<GovernedZone>([
  'Global',
  'Clinical Operations',
  'Evidence Generation',
  'Marketplace',
  'Partnership',
  'Governance',
  'Quality',
  'AI Platform',
] as const)

function normalizeGovernedZone(zone: string | null): GovernedZone | null {
  const resolvedZone = zone ?? 'Global'
  return ALLOWED_ZONES.has(resolvedZone as GovernedZone) ? (resolvedZone as GovernedZone) : null
}

export async function handleSemanticContextGet(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url)

  if (searchParams.get('view') === 'governed-context') {
    const zone = normalizeGovernedZone(searchParams.get('zone'))
    const ontologyStandard = searchParams.get('ontologyStandard') ?? undefined

    if (!zone) {
      return jsonBadRequest('Invalid zone for governed context.', {
        code: 'INVALID_GOVERNED_CONTEXT_ZONE',
        retryable: false,
      })
    }

    try {
      const resource = await buildGovernedContextResource({
        zone,
        ontologyStandard: ontologyStandard as OntologyStandard | undefined,
      })

      return NextResponse.json(
        { resource },
        {
          headers: {
            'Cache-Control': 'no-store',
          },
        }
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load governed context.'
      return jsonServerError(message, {
        code: 'GOVERNED_CONTEXT_BUILD_FAILED',
        retryable: false,
      })
    }
  }

  const type = searchParams.get('type') as any
  const nodes = await fetchContextNodes(type || undefined)

  return NextResponse.json({ nodes }, {
    headers: {
      'X-Debug-Source': 'Turso-Remote',
      'X-Debug-Count': nodes.length.toString(),
    },
  })
}

export async function handleSemanticContextPost(request: Request): Promise<NextResponse> {
  const body = await request.json()
  const node: ContextNode = {
    id: body.id || crypto.randomUUID(),
    updated_at: new Date().toISOString(),
    ...body,
  }

  await saveContextNode(node)

  return NextResponse.json({ success: true, id: node.id })
}