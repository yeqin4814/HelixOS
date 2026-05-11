import { buildDiscoveryRunPlan } from './discovery-intent-service'
import type { FaersSignalScore } from './faers-signal-service'

export interface DiscoveryCommandAction {
  id: string
  title: string
  detail: string
}

export interface DiscoveryCommandProduct {
  id?: string
  name: string
  activeIngredient?: string
}

export interface DiscoveryCommandFaersFilters {
  dateFrom?: string
  dateTo?: string
  seriousOnly?: boolean
}

export type DiscoveryCommandResult =
  | {
      kind: 'watchlist-add'
      runLabel: string
      summary: string
      product: DiscoveryCommandProduct
      actions: DiscoveryCommandAction[]
    }
  | {
      kind: 'watchlist-review'
      runLabel: string
      summary: string
      product: DiscoveryCommandProduct
      actions: DiscoveryCommandAction[]
    }
  | {
      kind: 'drug-research'
      runLabel: string
      summary: string
      product: DiscoveryCommandProduct
      actions: DiscoveryCommandAction[]
      canAddToWatchlist: boolean
      filters?: DiscoveryCommandFaersFilters
    }
  | {
      kind: 'workflow-plan'
      runLabel: string
      summary: string
      actions: DiscoveryCommandAction[]
    }

export function classifyDiscoveryCommand(query: string) {
  const normalizedQuery = query.trim()
  const addMatch = normalizedQuery.match(/^add\s+(.+?)\s+to\s+watch\s*list$/i)
  if (addMatch) {
    return {
      kind: 'watchlist-add' as const,
      drugQuery: addMatch[1].trim(),
    }
  }

  if (looksLikeDrugSearch(normalizedQuery)) {
    return {
      kind: 'drug-research' as const,
      drugQuery: normalizedQuery,
    }
  }

  return {
    kind: 'workflow-plan' as const,
  }
}

export function buildWorkflowPlanResult(query: string, products: Array<{ id: string; name: string; activeIngredient?: string; status: string }>): DiscoveryCommandResult {
  const plan = buildDiscoveryRunPlan(query, products)
  return {
    kind: 'workflow-plan',
    runLabel: plan.runLabel,
    summary: plan.summary,
    actions: plan.steps.map((step) => ({
      id: step.id,
      title: step.title,
      detail: step.detail,
    })),
  }
}

export function buildWatchlistAddResult(product: DiscoveryCommandProduct, alreadyMonitored = false): DiscoveryCommandResult {
  return {
    kind: 'watchlist-add',
    runLabel: alreadyMonitored ? 'Already on watchlist' : 'Watchlist updated',
    summary: alreadyMonitored
      ? `${product.name} is already on the watchlist.`
      : `${product.name} was added to the watchlist and is now ready for Discovery scans.`,
    product,
    actions: [
      {
        id: 'watchlist-add',
        title: alreadyMonitored ? 'Watchlist unchanged' : 'Added to watchlist',
        detail: alreadyMonitored
          ? `${product.name} already exists as an active monitored product.`
          : `${product.name} is now an active monitored product for Discovery workflows.`,
      },
    ],
  }
}

export function buildDrugResearchResult(
  product: DiscoveryCommandProduct,
  faersSignals: FaersSignalScore[],
  literatureCount: number,
  literatureIds: string[],
  filters?: DiscoveryCommandFaersFilters,
): DiscoveryCommandResult {
  const faersSummary =
    faersSignals.length > 0
      ? `Emerging FAERS signals: ${faersSignals.slice(0, 3).map((signal) => `${signal.reaction} (PRR ${signal.prr.toFixed(1)}, ROR ${signal.ror.toFixed(1)})`).join(', ')}.`
      : 'No strong FAERS signals were returned in the initial query window.'

  const literatureSummary = literatureCount > 0
    ? `PubMed returned ${literatureCount} literature records for follow-up review.`
    : 'PubMed did not return literature matches in the initial search window.'

  return {
    kind: 'drug-research',
    runLabel: `Signals Agent: ${product.name} research summary`,
    summary: `Queried FAERS signal metrics and literature for ${product.name}. ${faersSummary} ${literatureSummary}`,
    product,
    canAddToWatchlist: true,
    filters,
    actions: [
      {
        id: 'faers',
        title: 'Queried FAERS',
        detail: faersSummary,
      },
      {
        id: 'literature',
        title: 'Queried literature',
        detail: literatureCount > 0
          ? `PubMed returned ${literatureCount} matches. Sample PMIDs: ${literatureIds.slice(0, 3).join(', ')}.`
          : 'No PubMed matches were returned for the initial drug search.',
      },
      {
        id: 'next-step',
        title: 'Prepared next actions',
        detail: `Use this summary to review and validate ${product.name} before deciding whether to add it to the monitored watchlist or generate a report.`,
      },
    ],
  }
}

export function buildWatchlistReviewResult(product: DiscoveryCommandProduct): DiscoveryCommandResult {
  return {
    kind: 'watchlist-review',
    runLabel: `Review zone: ${product.name}`,
    summary: `${product.name} is already on the watchlist. Opening the latest review summary for this monitored drug.`,
    product,
    actions: [
      {
        id: 'review-zone',
        title: 'Open review zone',
        detail: `Resume the latest reviewable signal for ${product.name} instead of re-running initial discovery research.`,
      },
    ],
  }
}

function looksLikeDrugSearch(query: string) {
  if (!query) {
    return false
  }

  return query.split(/\s+/).length <= 4 && !/[.!?]/.test(query)
}