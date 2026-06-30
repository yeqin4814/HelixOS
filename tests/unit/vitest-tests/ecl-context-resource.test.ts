import { beforeEach, describe, expect, it, vi } from 'vitest'
import { buildGovernedContextResource } from '@/lib/agents/ecl/context-resource'

const fetchSemanticModels = vi.fn()
const getOntologyContextByDomain = vi.fn()

vi.mock('@/packages/core/agents/src/semantic/data', () => ({
  fetchSemanticModels: (...args: any[]) => fetchSemanticModels(...args),
}))

vi.mock('@/lib/domain/ontology', () => ({
  getOntologyContextByDomain: (...args: any[]) => getOntologyContextByDomain(...args),
}))

describe('buildGovernedContextResource', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    fetchSemanticModels.mockResolvedValue([
      {
        id: 'model-certified',
        name: 'Certified Cohort Model',
        ontologyStandard: 'CDISC',
        ontologyPath: ['CDISC', 'SDTM'],
        status: 'Certified',
      },
      {
        id: 'model-under-review',
        name: 'Pipeline Cohort Model',
        ontologyStandard: 'CDISC',
        ontologyPath: ['CDISC', 'ADaM'],
        status: 'Under Review',
      },
    ])
    getOntologyContextByDomain.mockReturnValue({
      availableObjects: [{ id: 'obj-1', type: 'DataAsset', name: 'Asset', schemaRefs: ['asset_table'] }],
      availableActions: [
        {
          id: 'action-1',
          type: 'ExecuteComplianceCheck',
          description: 'Check policy applicability',
          boundObjectType: 'PolicyDocument',
          requiredPermissions: ['read:policy', 'execute:governance'],
        },
      ],
    })
  })

  it('builds a governed context resource from semantic models and ontology context', async () => {
    const resource = await buildGovernedContextResource({
      zone: 'Governance',
      ontologyStandard: 'CDISC',
    })

    expect(fetchSemanticModels).toHaveBeenCalledWith('CDISC')
    expect(getOntologyContextByDomain).toHaveBeenCalledWith('Governance')
    expect(resource.kind).toBe('governed-context')
    expect(resource.scope.zone).toBe('Governance')
    expect(resource.semanticModels).toHaveLength(2)
    expect(resource.semanticModels[0].endorsementStatus).toBe('Certified')
    expect(resource.semanticModels[1].endorsementStatus).toBe('Experimental')
    expect(resource.policyApplicability.verdict).toBe('Review')
    expect(resource.policyApplicability.canServeAtInference).toBe(true)
    expect(resource.policyApplicability.endorsementStatus).toBe('Experimental')
    expect(resource.policyApplicability.requiredPermissions).toEqual([
      'read:policy',
      'execute:governance',
    ])
  })
})