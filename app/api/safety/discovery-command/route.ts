import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireRole, validateJson } from '@/lib/api/route-security'
import { safetyConfigService } from '@/lib/services/safety/config-service'
import {
  buildDrugResearchResult,
  buildWatchlistAddResult,
  buildWatchlistReviewResult,
  buildWorkflowPlanResult,
  classifyDiscoveryCommand,
} from '@/lib/services/safety/discovery-command-service'
import { analyzeFaersSignals } from '@/lib/services/safety/faers-signal-service'

const commandSchema = z.object({
  query: z.string().min(1),
  faers: z.object({
    dateFrom: z.string().optional(),
    dateTo: z.string().optional(),
    seriousOnly: z.boolean().optional(),
  }).optional(),
})

const OPENFDA_LABEL_BASE = 'https://api.fda.gov/drug/label.json'
const PUBMED_ESEARCH = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi'

export async function POST(request: Request) {
  const authResult = await requireRole(request, ['pv_admin', 'pv_reviewer', 'pv_read_only'])
  if ('response' in authResult) return authResult.response

  const payload = validateJson(commandSchema, await request.json())
  if ('response' in payload) return payload.response

  try {
    const config = await safetyConfigService.getConfigOverview()
    const command = classifyDiscoveryCommand(payload.data.query)

    if (command.kind === 'watchlist-add') {
      if (authResult.user.role !== 'pv_admin') {
        return NextResponse.json({ error: 'Watchlist updates require pv_admin access.' }, { status: 403 })
      }

      const existing = config.products.find((product) => namesMatch(product.name, product.activeIngredient, command.drugQuery))
      if (existing?.status === 'active') {
        return NextResponse.json({
          result: buildWatchlistAddResult({ id: existing.id, name: existing.name, activeIngredient: existing.activeIngredient }, true),
        })
      }

      const candidate = await findDrugCandidate(command.drugQuery)
      const created = await safetyConfigService.createMonitoredProduct({
        name: candidate.name,
        activeIngredient: candidate.activeIngredient ?? candidate.name,
        indication: '',
        status: 'active',
      })

      return NextResponse.json({
        result: buildWatchlistAddResult({ id: created.id, name: created.name, activeIngredient: created.activeIngredient }),
      })
    }

    if (command.kind === 'drug-research') {
      const existing = config.products.find((product) => product.status === 'active' && namesMatch(product.name, product.activeIngredient, command.drugQuery))
      if (existing) {
        return NextResponse.json({
          result: buildWatchlistReviewResult({ id: existing.id, name: existing.name, activeIngredient: existing.activeIngredient }),
        })
      }

      const candidate = await findDrugCandidate(command.drugQuery)
      const faersAnalysis = await analyzeFaersSignals({
        drug: candidate.activeIngredient ?? candidate.name,
        dateFrom: payload.data.faers?.dateFrom,
        dateTo: payload.data.faers?.dateTo,
        seriousOnly: payload.data.faers?.seriousOnly,
        limit: 5,
      })
      const literature = await queryPubMed(candidate.activeIngredient ?? candidate.name)

      return NextResponse.json({
        result: buildDrugResearchResult(candidate, faersAnalysis.signals, literature.count, literature.ids, payload.data.faers),
      })
    }

    return NextResponse.json({
      result: buildWorkflowPlanResult(payload.data.query, config.products),
    })
  } catch (error) {
    console.error('Failed to execute Safety discovery command:', error)
    return NextResponse.json({ error: 'Failed to execute discovery command' }, { status: 500 })
  }
}

async function findDrugCandidate(query: string) {
  const search = `openfda.brand_name:"${escapeOpenFdaQuery(query)}*"+openfda.generic_name:"${escapeOpenFdaQuery(query)}*"`
  const url = `${OPENFDA_LABEL_BASE}?search=${encodeURIComponent(search)}&limit=1`

  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      next: { revalidate: 3600 },
    })

    if (!response.ok) {
      return { name: query, activeIngredient: query }
    }

    const payload = (await response.json()) as {
      results?: Array<{ openfda?: { brand_name?: string[]; generic_name?: string[] } }>
    }
    const result = payload.results?.[0]
    const name = result?.openfda?.brand_name?.[0] ?? result?.openfda?.generic_name?.[0] ?? query
    const activeIngredient = result?.openfda?.generic_name?.[0] ?? query
    return { name, activeIngredient }
  } catch {
    return { name: query, activeIngredient: query }
  }
}

async function queryPubMed(drugTerm: string) {
  const term = encodeURIComponent(`"${drugTerm}"[Title/Abstract]`)
  const url = `${PUBMED_ESEARCH}?db=pubmed&term=${term}&retmax=3&retmode=json`

  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'HelixOS-SafetyAgent/1.0' },
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) {
      return { count: 0, ids: [] as string[] }
    }

    const payload = (await response.json()) as { esearchresult?: { count?: string; idlist?: string[] } }
    return {
      count: Number.parseInt(payload.esearchresult?.count ?? '0', 10) || 0,
      ids: payload.esearchresult?.idlist ?? [],
    }
  } catch {
    return { count: 0, ids: [] as string[] }
  }
}

function namesMatch(name: string, activeIngredient: string | undefined, query: string) {
  const normalizedQuery = query.trim().toLowerCase()
  return name.toLowerCase() === normalizedQuery || activeIngredient?.toLowerCase() === normalizedQuery
}

function escapeOpenFdaQuery(value: string) {
  return value.replace(/[\\"]/g, ' ').trim()
}