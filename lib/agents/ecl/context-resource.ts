import { getOntologyContextByDomain } from '@/lib/domain/ontology'
import type { FunctionalZone } from '@/lib/data/insights-data'
import type { OntologyAction, OntologyObject } from '@/lib/domain/ontology'
import type { EndorsementStatus, SemanticModel } from '@/lib/domain/semantic-types'
import { fetchSemanticModels } from '@/packages/core/agents/src/semantic/data'

export type EclPolicyVerdict = 'Certified' | 'Blessed' | 'Review' | 'Blocked'

export interface EclContextScope {
  zone:
    | FunctionalZone
    | 'Global'
    | 'Clinical Operations'
    | 'Evidence Generation'
    | 'Marketplace'
    | 'Partnership'
    | 'Governance'
    | 'Quality'
    | 'AI Platform'
  ontologyStandard?: SemanticModel['ontologyStandard']
}

export interface EclSemanticModelSnapshot {
  id: string
  name: string
  ontologyStandard: SemanticModel['ontologyStandard']
  ontologyPath: string[]
  status: SemanticModel['status']
  endorsementStatus: EndorsementStatus
}

export interface EclPolicyApplicability {
  verdict: EclPolicyVerdict
  canServeAtInference: boolean
  endorsementStatus: EndorsementStatus
  requiredPermissions: string[]
  rationale: string
}

export interface EclContextResource {
  kind: 'governed-context'
  scope: EclContextScope
  generatedAt: string
  semanticModels: EclSemanticModelSnapshot[]
  ontology: {
    availableObjects: OntologyObject[]
    availableActions: OntologyAction[]
  }
  policyApplicability: EclPolicyApplicability
}

function mapEndorsementStatus(status?: SemanticModel['status']): EndorsementStatus {
  switch (status) {
    case 'Certified':
      return 'Certified'
    case 'Blessed':
    case 'Verified':
      return 'Blessed'
    case 'Deprecated':
      return 'Deprecated'
    case 'Draft':
    case 'Experimental':
    case 'Under Review':
    default:
      return 'Experimental'
  }
}

function derivePolicyVerdict(endorsementStatus: EndorsementStatus): EclPolicyVerdict {
  switch (endorsementStatus) {
    case 'Certified':
      return 'Certified'
    case 'Blessed':
      return 'Blessed'
    case 'Deprecated':
      return 'Blocked'
    case 'Experimental':
    default:
      return 'Review'
  }
}

function combineVerdicts(current: EclPolicyVerdict, next: EclPolicyVerdict): EclPolicyVerdict {
  const rank: Record<EclPolicyVerdict, number> = {
    Certified: 0,
    Blessed: 1,
    Review: 2,
    Blocked: 3,
  }

  return rank[next] > rank[current] ? next : current
}

function collectPermissions(actions: OntologyAction[]): string[] {
  return [...new Set(actions.flatMap((action) => action.requiredPermissions))]
}

export async function buildGovernedContextResource(scope: EclContextScope): Promise<EclContextResource> {
  const semanticModels = await fetchSemanticModels(scope.ontologyStandard)
  const ontology = getOntologyContextByDomain(scope.zone as FunctionalZone | 'Global')

  const snapshots = semanticModels.map((model) => ({
    id: model.id,
    name: model.name,
    ontologyStandard: model.ontologyStandard,
    ontologyPath: model.ontologyPath ?? [],
    status: model.status,
    endorsementStatus: mapEndorsementStatus(model.status),
  }))

  const endorsementStatus = snapshots.reduce<EndorsementStatus>(
    (current, model) => {
      if (model.endorsementStatus === 'Deprecated') {
        return 'Deprecated'
      }

      if (model.endorsementStatus === 'Experimental') {
        return current === 'Deprecated' ? current : 'Experimental'
      }

      if (model.endorsementStatus === 'Blessed') {
        return current === 'Deprecated' || current === 'Experimental' ? current : 'Blessed'
      }

      return current === 'Deprecated' || current === 'Experimental' || current === 'Blessed'
        ? current
        : 'Certified'
    },
    'Certified'
  )

  const verdict = snapshots.reduce<EclPolicyVerdict>(
    (current, model) => combineVerdicts(current, derivePolicyVerdict(model.endorsementStatus)),
    'Certified'
  )

  const requiredPermissions = collectPermissions(ontology.availableActions)

  return {
    kind: 'governed-context',
    scope,
    generatedAt: new Date().toISOString(),
    semanticModels: snapshots,
    ontology,
    policyApplicability: {
      verdict,
      canServeAtInference: verdict !== 'Blocked',
      endorsementStatus,
      requiredPermissions,
      rationale: verdict === 'Blocked'
        ? 'One or more semantic models are deprecated.'
        : verdict === 'Review'
          ? 'At least one semantic model is not yet certified.'
          : 'Semantic models are certified for inference-time context serving.',
    },
  }
}