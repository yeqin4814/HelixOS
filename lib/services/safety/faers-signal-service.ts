const OPENFDA_BASE = 'https://api.fda.gov/drug/event.json'

export interface ContingencyTable {
  a: number
  b: number
  c: number
  d: number
  n: number
}

export interface FaersSignalScore {
  reaction: string
  count: number
  table: ContingencyTable
  prr: number
  prrChi2: number
  prrPValue: number
  ror: number
  rorLower95: number
  rorUpper95: number
  ic: number
  ic025: number
  ic975: number
  fdrPValue?: number
  isSignal: boolean
  isStrongSignal: boolean
}

export interface AnalyzeFaersSignalsInput {
  drug: string
  dateFrom?: string
  dateTo?: string
  seriousOnly?: boolean
  limit?: number
}

export interface AnalyzeFaersSignalsResult {
  drug: string
  totalReports: number
  dateFrom?: string
  dateTo?: string
  seriousOnly?: boolean
  signals: FaersSignalScore[]
}

type FetchLike = typeof fetch

const analysisCache = new Map<string, AnalyzeFaersSignalsResult>()

interface OpenFdaMetaResponse {
  meta?: { results?: { total?: number } }
}

interface OpenFdaCountResponse {
  results?: Array<{ term?: string; count: number }>
}

export function computeDisproportionality(reaction: string, table: ContingencyTable): FaersSignalScore {
  const prr = computePRR(table)
  const chi2 = computeChi2(table)
  const pValue = chi2PValue1df(chi2)
  const ror = computeROR(table)
  const { lower, upper } = computeROR_CI(table)
  const ic = computeIC(table)
  const ic025 = computeIC025(table)
  const ic975 = computeIC975(table)

  return {
    reaction,
    count: table.a,
    table,
    prr,
    prrChi2: chi2,
    prrPValue: pValue,
    ror,
    rorLower95: lower,
    rorUpper95: upper,
    ic,
    ic025,
    ic975,
    isSignal: prr >= 2 && chi2 >= 4 && table.a >= 3,
    isStrongSignal: lower > 1 && ic025 > 0,
  }
}

export function applyBenjaminiHochberg(scores: FaersSignalScore[]): FaersSignalScore[] {
  if (scores.length === 0) {
    return scores
  }

  const indexed = scores
    .map((score, index) => ({ index, pValue: score.prrPValue }))
    .sort((left, right) => left.pValue - right.pValue)

  const adjusted = new Array<number>(scores.length)
  let cumulativeMin = 1

  for (let rank = indexed.length; rank >= 1; rank -= 1) {
    const current = indexed[rank - 1]
    const raw = (current.pValue * indexed.length) / rank
    cumulativeMin = Math.min(cumulativeMin, raw)
    adjusted[current.index] = Math.min(cumulativeMin, 1)
  }

  return scores.map((score, index) => ({
    ...score,
    fdrPValue: adjusted[index],
  }))
}

export async function analyzeFaersSignals(
  input: AnalyzeFaersSignalsInput,
  fetchImpl: FetchLike = fetch,
): Promise<AnalyzeFaersSignalsResult> {
  const cacheKey = JSON.stringify({
    drug: input.drug.trim().toUpperCase(),
    dateFrom: input.dateFrom ?? '',
    dateTo: input.dateTo ?? '',
    seriousOnly: Boolean(input.seriousOnly),
    limit: Math.min(Math.max(input.limit ?? 10, 1), 25),
  })
  const cached = analysisCache.get(cacheKey)
  if (cached) {
    return cached
  }

  const limit = Math.min(Math.max(input.limit ?? 10, 1), 25)
  const drugTotal = await fetchTotalReports(input, fetchImpl)
  if (drugTotal === 0) {
    const emptyResult = {
      drug: input.drug,
      totalReports: 0,
      dateFrom: input.dateFrom,
      dateTo: input.dateTo,
      seriousOnly: input.seriousOnly,
      signals: [],
    }
    analysisCache.set(cacheKey, emptyResult)
    return emptyResult
  }

  const [globalTotal, reactions] = await Promise.all([
    fetchGlobalTotal(input, fetchImpl),
    fetchTopReactions(input, limit, fetchImpl),
  ])

  const scores = await Promise.all(
    reactions.map(async (reaction) => {
      const reactionTotal = await fetchReactionTotal(reaction.term, input, fetchImpl)
      const table: ContingencyTable = {
        a: reaction.count,
        b: Math.max(drugTotal - reaction.count, 0),
        c: Math.max(reactionTotal - reaction.count, 0),
        d: Math.max(globalTotal - drugTotal - reactionTotal + reaction.count, 0),
        n: Math.max(globalTotal, 0),
      }

      return computeDisproportionality(reaction.term, table)
    }),
  )

  const corrected = applyBenjaminiHochberg(scores)
    .sort((left, right) => right.prr - left.prr)

  const result = {
    drug: input.drug,
    totalReports: drugTotal,
    dateFrom: input.dateFrom,
    dateTo: input.dateTo,
    seriousOnly: input.seriousOnly,
    signals: corrected,
  }
  analysisCache.set(cacheKey, result)
  return result
}

function buildDrugClause(drug: string) {
  const normalized = escapeOpenFdaValue(drug).toUpperCase()
  return `(patient.drug.openfda.generic_name:"${normalized}"+patient.drug.openfda.brand_name:"${normalized}"+patient.drug.medicinalproduct:"${normalized}")`
}

function buildDateClause(input: AnalyzeFaersSignalsInput) {
  if (!input.dateFrom || !input.dateTo) {
    return ''
  }

  return `receivedate:[${input.dateFrom}+TO+${input.dateTo}]`
}

function buildSearch(parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join('+AND+')
}

async function fetchTotalReports(input: AnalyzeFaersSignalsInput, fetchImpl: FetchLike) {
  const search = buildSearch([buildDrugClause(input.drug), buildDateClause(input), input.seriousOnly ? 'serious:1' : ''])
  const url = `${OPENFDA_BASE}?search=${search}&limit=1`
  return fetchMetaTotal(url, fetchImpl)
}

async function fetchGlobalTotal(input: AnalyzeFaersSignalsInput, fetchImpl: FetchLike) {
  const search = buildSearch([buildDateClause(input), input.seriousOnly ? 'serious:1' : ''])
  const url = search ? `${OPENFDA_BASE}?search=${search}&limit=1` : `${OPENFDA_BASE}?limit=1`
  return fetchMetaTotal(url, fetchImpl)
}

async function fetchTopReactions(input: AnalyzeFaersSignalsInput, limit: number, fetchImpl: FetchLike) {
  const search = buildSearch([buildDrugClause(input.drug), buildDateClause(input), input.seriousOnly ? 'serious:1' : ''])
  const url = `${OPENFDA_BASE}?search=${search}&count=patient.reaction.reactionmeddrapt.exact&limit=${limit}`
  const response = await fetchImpl(url)
  if (!response.ok) {
    return [] as Array<{ term: string; count: number }>
  }

  const payload = (await response.json()) as OpenFdaCountResponse
  return (payload.results ?? [])
    .map((entry) => ({ term: entry.term ?? '', count: entry.count }))
    .filter((entry) => Boolean(entry.term))
}

async function fetchReactionTotal(reaction: string, input: AnalyzeFaersSignalsInput, fetchImpl: FetchLike) {
  const search = buildSearch([
    `patient.reaction.reactionmeddrapt.exact:"${encodeURIComponent(reaction.toUpperCase()).replace(/%22/g, '')}"`,
    buildDateClause(input),
    input.seriousOnly ? 'serious:1' : '',
  ])
  const url = `${OPENFDA_BASE}?search=${search}&limit=1`
  return fetchMetaTotal(url, fetchImpl)
}

async function fetchMetaTotal(url: string, fetchImpl: FetchLike) {
  try {
    const response = await fetchImpl(url)
    if (!response.ok) {
      return 0
    }

    const payload = (await response.json()) as OpenFdaMetaResponse
    return payload.meta?.results?.total ?? 0
  } catch {
    return 0
  }
}

function computePRR(table: ContingencyTable) {
  if (table.a + table.b === 0 || table.c + table.d === 0 || table.c === 0) {
    return 0
  }
  return (table.a / (table.a + table.b)) / (table.c / (table.c + table.d))
}

function computeChi2(table: ContingencyTable) {
  const numerator = (table.a * table.d - table.b * table.c) ** 2 * (table.a + table.b + table.c + table.d)
  const denominator = (table.a + table.b) * (table.c + table.d) * (table.a + table.c) * (table.b + table.d)
  if (denominator === 0) {
    return 0
  }
  return numerator / denominator
}

function computeROR(table: ContingencyTable) {
  if (table.b === 0 || table.c === 0) {
    return 0
  }
  return (table.a * table.d) / (table.b * table.c)
}

function computeROR_CI(table: ContingencyTable) {
  if (table.a === 0 || table.b === 0 || table.c === 0 || table.d === 0) {
    return { lower: 0, upper: 0 }
  }
  const logRor = Math.log((table.a * table.d) / (table.b * table.c))
  const standardError = Math.sqrt(1 / table.a + 1 / table.b + 1 / table.c + 1 / table.d)
  return {
    lower: Math.exp(logRor - 1.96 * standardError),
    upper: Math.exp(logRor + 1.96 * standardError),
  }
}

function computeIC(table: ContingencyTable) {
  if (table.a <= 0 || table.a + table.b === 0 || table.a + table.c === 0 || table.n === 0) {
    return 0
  }
  const expected = ((table.a + table.b) * (table.a + table.c)) / table.n
  if (expected === 0) {
    return 0
  }
  return Math.log2(table.a / expected)
}

function computeIC025(table: ContingencyTable) {
  if (table.a <= 0) {
    return 0
  }
  return computeIC(table) - 1.96 * (1 / (Math.LN2 * Math.sqrt(Math.max(table.a, 0.5))))
}

function computeIC975(table: ContingencyTable) {
  if (table.a <= 0) {
    return 0
  }
  return computeIC(table) + 1.96 * (1 / (Math.LN2 * Math.sqrt(Math.max(table.a, 0.5))))
}

function chi2PValue1df(chi2: number) {
  if (chi2 <= 0) {
    return 1
  }
  return 2 * (1 - normalCdf(Math.sqrt(chi2)))
}

function normalCdf(x: number) {
  if (x < -8) return 0
  if (x > 8) return 1

  const a1 = 0.254829592
  const a2 = -0.284496736
  const a3 = 1.421413741
  const a4 = -1.453152027
  const a5 = 1.061405429
  const p = 0.3275911
  const sign = x < 0 ? -1 : 1
  const absolute = Math.abs(x)
  const t = 1 / (1 + p * absolute)
  const y =
    1 -
    ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) *
      t *
      Math.exp((-absolute * absolute) / 2)

  return 0.5 * (1 + sign * y)
}

function escapeOpenFdaValue(value: string) {
  return value.replace(/[\\"]/g, ' ').trim()
}