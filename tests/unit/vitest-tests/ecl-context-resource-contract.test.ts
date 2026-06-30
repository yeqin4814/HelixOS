import { beforeEach, describe, expect, it, vi } from 'vitest'
import { handleSemanticContextGet } from '@/lib/agents/ecl/context-route'

const buildGovernedContextResource = vi.fn()

vi.mock('@/lib/agents/ecl/context-resource', () => ({
  buildGovernedContextResource: (...args: any[]) => buildGovernedContextResource(...args),
}))

describe('handleSemanticContextGet', () => {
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

  it('returns a governed context resource for the requested zone', async () => {
    const response = await handleSemanticContextGet(
      new Request('http://localhost/api/agents/semantic/context?view=governed-context&zone=Governance&ontologyStandard=CDISC')
    )

    expect(buildGovernedContextResource).toHaveBeenCalledWith({
      zone: 'Governance',
      ontologyStandard: 'CDISC',
    })
    expect(response.status).toBe(200)

    const payload = await response.json()
    expect(payload.resource.kind).toBe('governed-context')
    expect(payload.resource.scope.zone).toBe('Governance')
  })

  it('rejects invalid governed context zones with 400', async () => {
    const response = await handleSemanticContextGet(
      new Request('http://localhost/api/agents/semantic/context?view=governed-context&zone=NotARealZone')
    )

    expect(response.status).toBe(400)
    expect(buildGovernedContextResource).not.toHaveBeenCalled()

    const payload = await response.json()
    expect(payload).toEqual(
      expect.objectContaining({
        success: false,
        error: 'Invalid zone for governed context.',
        code: 'INVALID_GOVERNED_CONTEXT_ZONE',
      })
    )
  })

  it('returns a stable 500 error envelope when governed context build fails', async () => {
    buildGovernedContextResource.mockRejectedValueOnce(new Error('ontology backend offline'))

    const response = await handleSemanticContextGet(
      new Request('http://localhost/api/agents/semantic/context?view=governed-context&zone=Governance')
    )

    expect(response.status).toBe(500)

    const payload = await response.json()
    expect(payload).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: 'GOVERNED_CONTEXT_BUILD_FAILED',
      })
    )
  })
})