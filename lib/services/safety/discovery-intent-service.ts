export interface DiscoveryMonitoredProduct {
  id: string
  name: string
  activeIngredient?: string
  status: string
}

export interface DiscoveryIntentPreview {
  summary: string
  analyticalMethod:
    | 'signal-surveillance'
    | 'comparative-review'
    | 'literature-deep-dive'
    | 'case-series-triage'
    | 'rwd-validation'
  sources: Array<'internal-cases' | 'faers' | 'literature' | 'rwd'>
  targetProducts: DiscoveryMonitoredProduct[]
  suggestedPrompts: string[]
  suggestedIntents: Array<{
    title: string
    subtitle: string
  }>
  confidence: 'high' | 'medium'
}

export interface DiscoveryRunPlan {
  runLabel: string
  summary: string
  analyticalMethod: DiscoveryIntentPreview['analyticalMethod']
  sources: DiscoveryIntentPreview['sources']
  targetProducts: DiscoveryMonitoredProduct[]
  steps: Array<{
    id: string
    title: string
    detail: string
    sourceType: 'agent' | 'internal' | 'external'
    sourceLabel: string
    status: 'planned'
  }>
}

const DEFAULT_SOURCES: DiscoveryIntentPreview['sources'] = ['internal-cases', 'faers', 'literature']

export function inferDiscoveryIntent(
  query: string,
  products: DiscoveryMonitoredProduct[],
): DiscoveryIntentPreview {
  const normalizedQuery = query.trim().toLowerCase()
  const activeProducts = products.filter((product) => product.status === 'active')
  const targetProducts = matchProducts(normalizedQuery, activeProducts)

  const analyticalMethod = inferAnalyticalMethod(normalizedQuery)
  const sources = inferSources(normalizedQuery)
  const scopedProducts = targetProducts.length > 0 ? targetProducts : activeProducts.slice(0, 3)
  const productLabel = scopedProducts.length > 0 ? scopedProducts.map((product) => product.name).join(', ') : 'the active watchlist'

  return {
    summary: buildSummary(analyticalMethod, productLabel, sources),
    analyticalMethod,
    sources,
    targetProducts: scopedProducts,
    suggestedPrompts: buildSuggestedPrompts(analyticalMethod, scopedProducts, sources),
    suggestedIntents: buildSuggestedIntents(analyticalMethod, scopedProducts, sources),
    confidence: normalizedQuery.length >= 20 || targetProducts.length > 0 ? 'high' : 'medium',
  }
}

export function buildDiscoveryRunPlan(
  query: string,
  products: DiscoveryMonitoredProduct[],
): DiscoveryRunPlan {
  const intent = inferDiscoveryIntent(query, products)
  const targetLabel = intent.targetProducts.length > 0 ? intent.targetProducts.map((product) => product.name).join(', ') : 'watchlist surveillance'

  const steps: DiscoveryRunPlan['steps'] = [
    {
      id: 'intent',
      title: 'Interpret request',
      detail: `Signals Agent classifies this request as ${formatMethod(intent.analyticalMethod)} for ${targetLabel}.`,
      sourceType: 'agent',
      sourceLabel: 'Intent interpreter',
      status: 'planned',
    },
  ]

  if (intent.sources.includes('internal-cases')) {
    steps.push({
      id: 'internal-cases',
      title: 'Review internal case intake',
      detail: 'Check new intake, prior validated cases, and recent reviewer transitions for watchlist products.',
      sourceType: 'internal',
      sourceLabel: 'Safety case intake',
      status: 'planned',
    })
  }

  if (intent.sources.includes('faers')) {
    steps.push({
      id: 'faers',
      title: 'Run FAERS disproportionality scan',
      detail: 'Query OpenFDA FAERS and prioritise emerging event terms against monitored events.',
      sourceType: 'external',
      sourceLabel: 'FAERS / OpenFDA',
      status: 'planned',
    })
  }

  if (intent.sources.includes('literature')) {
    steps.push({
      id: 'literature',
      title: 'Scan literature evidence',
      detail: 'Pull targeted PubMed evidence and cluster publications that support or challenge the emerging signal.',
      sourceType: 'external',
      sourceLabel: 'PubMed / literature',
      status: 'planned',
    })
  }

  if (intent.sources.includes('rwd')) {
    steps.push({
      id: 'rwd',
      title: 'Queue RWD validation',
      detail: 'Prepare a downstream validation step against observational or claims-derived evidence when available.',
      sourceType: 'external',
      sourceLabel: 'RWD / observational',
      status: 'planned',
    })
  }

  steps.push({
    id: 'synthesis',
    title: 'Synthesize candidate signals',
    detail: 'Merge internal and external findings into a prioritized Discovery queue for reviewer follow-up.',
    sourceType: 'agent',
    sourceLabel: 'Signals Agent',
    status: 'planned',
  })

  return {
    runLabel: `Signals Agent: ${formatMethod(intent.analyticalMethod)}`,
    summary: intent.summary,
    analyticalMethod: intent.analyticalMethod,
    sources: intent.sources,
    targetProducts: intent.targetProducts,
    steps,
  }
}

function matchProducts(query: string, products: DiscoveryMonitoredProduct[]) {
  if (!query) {
    return []
  }

  return products.filter((product) => {
    const name = product.name.toLowerCase()
    const ingredient = product.activeIngredient?.toLowerCase() ?? ''
    return name.includes(query) || ingredient.includes(query) || query.includes(name) || (ingredient && query.includes(ingredient))
  })
}

function inferAnalyticalMethod(query: string): DiscoveryIntentPreview['analyticalMethod'] {
  if (/(compare|versus|vs\b|difference|head[- ]to[- ]head)/.test(query)) {
    return 'comparative-review'
  }
  if (/(real world|real-world|claims|ehr|emr|observational|registry)/.test(query)) {
    return 'rwd-validation'
  }
  if (/(case|intake|triage|validate|adjudicat)/.test(query)) {
    return 'case-series-triage'
  }
  if (/(paper|literature|pubmed|publication|mechanism|abstract)/.test(query)) {
    return 'literature-deep-dive'
  }
  return 'signal-surveillance'
}

function inferSources(query: string): DiscoveryIntentPreview['sources'] {
  const sources = new Set<DiscoveryIntentPreview['sources'][number]>()

  if (!query) {
    return DEFAULT_SOURCES
  }

  if (/(faers|openfda|spontaneous|disproportionality|signal)/.test(query) || query.length > 0) {
    sources.add('faers')
  }
  if (/(paper|literature|pubmed|publication|mechanism|abstract|systematic)/.test(query) || query.length > 0) {
    sources.add('literature')
  }
  if (/(case|intake|internal|validated|adjudicat|triage)/.test(query) || query.length > 0) {
    sources.add('internal-cases')
  }
  if (/(real world|real-world|claims|ehr|emr|observational|registry)/.test(query)) {
    sources.add('rwd')
  }

  return (Array.from(sources) as DiscoveryIntentPreview['sources']).sort(sourceRank)
}

function sourceRank(left: DiscoveryIntentPreview['sources'][number], right: DiscoveryIntentPreview['sources'][number]) {
  const order = {
    'internal-cases': 0,
    faers: 1,
    literature: 2,
    rwd: 3,
  }
  return order[left] - order[right]
}

function buildSummary(
  method: DiscoveryIntentPreview['analyticalMethod'],
  productLabel: string,
  sources: DiscoveryIntentPreview['sources'],
) {
  return `${formatMethod(method)} across ${productLabel} using ${sources.map(formatSource).join(', ')}.`
}

function buildSuggestedPrompts(
  method: DiscoveryIntentPreview['analyticalMethod'],
  products: DiscoveryMonitoredProduct[],
  sources: DiscoveryIntentPreview['sources'],
) {
  const leadProduct = products[0]?.name ?? 'watchlist drugs'
  const companionProduct = products[1]?.name ?? 'priority comparator'

  switch (method) {
    case 'comparative-review':
      return [
        `Compare emerging signals between ${leadProduct} and ${companionProduct}.`,
        `Summarize where ${leadProduct} differs from ${companionProduct} across FAERS, literature, and internal cases.`,
      ]
    case 'literature-deep-dive':
      return [
        `Find mechanism and literature evidence for ${leadProduct}.`,
        `Pull publication evidence that validates or challenges the leading signal for ${leadProduct}.`,
      ]
    case 'case-series-triage':
      return [
        `Validate recent case intake for ${leadProduct} and highlight cases that strengthen the signal.`,
        `Review internal cases plus FAERS evidence for ${leadProduct}.`,
      ]
    case 'rwd-validation':
      return [
        `Plan real-world validation for ${leadProduct} after initial signal detection.`,
        `Combine watchlist surveillance with an observational follow-up for ${leadProduct}.`,
      ]
    default:
      return [
        `Scan ${leadProduct} for emerging safety signals across ${sources.map(formatSource).join(', ')}.`,
        `Identify and validate new watchlist signals for ${leadProduct}.`,
      ]
  }
}

function buildSuggestedIntents(
  method: DiscoveryIntentPreview['analyticalMethod'],
  products: DiscoveryMonitoredProduct[],
  sources: DiscoveryIntentPreview['sources'],
) {
  return buildSuggestedPrompts(method, products, sources).map((prompt, index) => ({
    title: prompt,
    subtitle: index === 0 ? formatMethod(method) : `Uses ${sources.map(formatSource).join(', ')}`,
  }))
}

function formatMethod(method: DiscoveryIntentPreview['analyticalMethod']) {
  switch (method) {
    case 'comparative-review':
      return 'Comparative review'
    case 'literature-deep-dive':
      return 'Literature deep dive'
    case 'case-series-triage':
      return 'Signal surveillance'
    case 'rwd-validation':
      return 'RWD validation'
    default:
      return 'Signal surveillance'
  }
}

function formatSource(source: DiscoveryIntentPreview['sources'][number]) {
  switch (source) {
    case 'internal-cases':
      return 'internal cases'
    case 'faers':
      return 'FAERS'
    case 'literature':
      return 'literature'
    case 'rwd':
      return 'RWD'
  }
}