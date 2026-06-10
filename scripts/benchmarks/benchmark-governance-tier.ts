/**
 * Governance Tier Benchmark
 *
 * Validates whether the fast tier (Gemma 4 E4B QAT) is appropriate for the
 * governance orchestrator's analyze step — currently using fast tier but
 * MISLABELED as "reasoning" in the output metadata.
 *
 * Methodology:
 *   - Use the EXACT system/human prompt the orchestrator uses
 *   - 3 representative governance queries (drift, breach triage, policy interp)
 *   - 5 iterations per (tier × query) = 30 total LLM calls
 *   - Measure: latency, JSON validity, summary length, action count,
 *              tokens (when available), p50/p95
 *
 * Run from repo root:
 *   npx tsx scripts/benchmarks/benchmark-governance-tier.ts
 *
 * Requires: OLLAMA_FAST_URL + OLLAMA_BASE_URL pointing to live llama-server
 * endpoints (use SSH tunnel to Blackwell if running locally).
 */

import { getLangChainModel } from '../../packages/core/agents/src/voltagent-config'
import { HumanMessage, SystemMessage } from '@langchain/core/messages'

// ─── Exact prompt from lib/agents/governance/governance-orchestrator.ts ───
const SYSTEM_PROMPT =
  'You are a governance analysis agent. Return strict JSON with keys: summary (string), actions (string[]). Keep summary under 240 chars and actions to 3 items max.'

const QUERIES = [
  {
    label: 'drift',
    text: 'Data quality drift increased +3.4% in oncology cohorts over the last 7 days. Policy fit score dropped 2 points. What actions should we take this week?'
  },
  {
    label: 'breach',
    text: 'Three threshold breaches detected: exception velocity +18%, access certification SLA missed for 5 assets, and policy override count doubled. Triage.'
  },
  {
    label: 'policy',
    text: 'New EU AI Act provisions require human-in-the-loop for high-risk decisions. Which Helix policies need updates and what is the rollout sequence?'
  }
] as const

const ITERATIONS = 5

type TierName = 'fast' | 'reasoning'

type RunResult = {
  tier: TierName
  query: string
  iteration: number
  latencyMs: number
  ok: boolean
  jsonValid: boolean
  summaryLen: number
  actionCount: number
  outputBytes: number
  error?: string
}

function tryParse(content: unknown): { jsonValid: boolean; summaryLen: number; actionCount: number; bytes: number } {
  const raw = typeof content === 'string'
    ? content
    : Array.isArray(content)
      ? content.map((p: any) => (typeof p === 'string' ? p : p?.text ?? '')).join('')
      : ''
  const bytes = Buffer.byteLength(raw, 'utf8')
  try {
    // Strip markdown code fences if model wraps JSON
    const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim()
    const parsed = JSON.parse(cleaned)
    const summary = typeof parsed.summary === 'string' ? parsed.summary : ''
    const actions = Array.isArray(parsed.actions) ? parsed.actions.filter((a: unknown) => typeof a === 'string') : []
    return { jsonValid: true, summaryLen: summary.length, actionCount: actions.length, bytes }
  } catch {
    return { jsonValid: false, summaryLen: 0, actionCount: 0, bytes }
  }
}

async function runOne(tier: TierName, query: { label: string; text: string }, iter: number): Promise<RunResult> {
  const base: RunResult = {
    tier,
    query: query.label,
    iteration: iter,
    latencyMs: 0,
    ok: false,
    jsonValid: false,
    summaryLen: 0,
    actionCount: 0,
    outputBytes: 0
  }
  const model = getLangChainModel(tier)
  if (!model) {
    return { ...base, error: `${tier} model unavailable` }
  }
  const start = Date.now()
  try {
    const response = await model.invoke([
      new SystemMessage(SYSTEM_PROMPT),
      new HumanMessage(`Analyze this governance request and provide concise recommendations:\n${query.text}`)
    ])
    const latencyMs = Date.now() - start
    const parsed = tryParse(response.content)
    return {
      ...base,
      latencyMs,
      ok: true,
      jsonValid: parsed.jsonValid,
      summaryLen: parsed.summaryLen,
      actionCount: parsed.actionCount,
      outputBytes: parsed.bytes
    }
  } catch (err) {
    return {
      ...base,
      latencyMs: Date.now() - start,
      error: err instanceof Error ? err.message : String(err)
    }
  }
}

function pct(arr: number[], p: number): number {
  if (arr.length === 0) return 0
  const sorted = [...arr].sort((a, b) => a - b)
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))
  return sorted[idx]
}

function summarize(tier: TierName, results: RunResult[]) {
  const okResults = results.filter((r) => r.ok)
  const latencies = okResults.map((r) => r.latencyMs)
  const successRate = (okResults.length / results.length) * 100
  const jsonValidRate = (okResults.filter((r) => r.jsonValid).length / Math.max(1, okResults.length)) * 100
  const avgActions = okResults.reduce((s, r) => s + r.actionCount, 0) / Math.max(1, okResults.length)
  const avgSummaryLen = okResults.reduce((s, r) => s + r.summaryLen, 0) / Math.max(1, okResults.length)
  const avgBytes = okResults.reduce((s, r) => s + r.outputBytes, 0) / Math.max(1, okResults.length)

  return {
    tier,
    n: results.length,
    successRate: successRate.toFixed(1) + '%',
    jsonValidRate: jsonValidRate.toFixed(1) + '%',
    latencyP50ms: Math.round(pct(latencies, 50)),
    latencyP95ms: Math.round(pct(latencies, 95)),
    latencyMeanMs: latencies.length ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length) : 0,
    avgActions: avgActions.toFixed(1),
    avgSummaryLen: Math.round(avgSummaryLen),
    avgOutputBytes: Math.round(avgBytes)
  }
}

async function main() {
  const env = {
    OLLAMA_BASE_URL: process.env.OLLAMA_BASE_URL || '(default)',
    OLLAMA_FAST_URL: process.env.OLLAMA_FAST_URL || '(default)',
    OLLAMA_FAST_MODEL: process.env.OLLAMA_FAST_MODEL || '(default)',
    OLLAMA_REASONING_MODEL: process.env.OLLAMA_REASONING_MODEL || '(default)'
  }

  console.log('\n═══════════════════════════════════════════════════════════════════════════════')
  console.log(' GOVERNANCE TIER BENCHMARK')
  console.log('═══════════════════════════════════════════════════════════════════════════════')
  console.log(` Time:    ${new Date().toISOString()}`)
  console.log(` Queries: ${QUERIES.length}  ·  Iterations/query: ${ITERATIONS}  ·  Total per tier: ${QUERIES.length * ITERATIONS}`)
  console.log(` Env:     OLLAMA_BASE_URL=${env.OLLAMA_BASE_URL}`)
  console.log(`          OLLAMA_FAST_URL=${env.OLLAMA_FAST_URL}`)
  console.log(`          OLLAMA_FAST_MODEL=${env.OLLAMA_FAST_MODEL}`)
  console.log(`          OLLAMA_REASONING_MODEL=${env.OLLAMA_REASONING_MODEL}`)
  console.log('───────────────────────────────────────────────────────────────────────────────')

  const allResults: RunResult[] = []
  const tiers: TierName[] = ['fast', 'reasoning']

  // Warm-up — first call to each tier is slower (model warmup, connection)
  console.log('\n[warmup] one call per tier (excluded from results)...')
  for (const tier of tiers) {
    const w = await runOne(tier, QUERIES[0], 0)
    console.log(`  ${tier.padEnd(10)} warmup: ${w.ok ? 'ok' : 'FAILED'} ${w.latencyMs}ms${w.error ? ' · ' + w.error : ''}`)
  }

  for (const tier of tiers) {
    console.log(`\n[${tier}] running ${QUERIES.length * ITERATIONS} iterations...`)
    for (const q of QUERIES) {
      for (let i = 1; i <= ITERATIONS; i++) {
        const r = await runOne(tier, q, i)
        allResults.push(r)
        process.stdout.write(`  ${tier.padEnd(10)} ${q.label.padEnd(8)} iter ${i}/${ITERATIONS}: ${r.ok ? `${String(r.latencyMs).padStart(5)}ms json=${r.jsonValid ? 'Y' : 'N'} actions=${r.actionCount}` : `FAILED · ${r.error}`}\n`)
      }
    }
  }

  console.log('\n═══════════════════════════════════════════════════════════════════════════════')
  console.log(' SUMMARY')
  console.log('═══════════════════════════════════════════════════════════════════════════════')

  const fastSummary = summarize('fast', allResults.filter((r) => r.tier === 'fast'))
  const reasoningSummary = summarize('reasoning', allResults.filter((r) => r.tier === 'reasoning'))

  console.table([fastSummary, reasoningSummary])

  // Per-query breakdown
  console.log('\nPer-query breakdown:')
  for (const q of QUERIES) {
    const fastQ = summarize('fast', allResults.filter((r) => r.tier === 'fast' && r.query === q.label))
    const reasoningQ = summarize('reasoning', allResults.filter((r) => r.tier === 'reasoning' && r.query === q.label))
    console.log(`\n  [${q.label}]`)
    console.table([fastQ, reasoningQ])
  }

  // Verdict
  const fastP50 = fastSummary.latencyP50ms
  const reasoningP50 = reasoningSummary.latencyP50ms
  const speedup = reasoningP50 > 0 ? (reasoningP50 / Math.max(1, fastP50)).toFixed(2) : 'n/a'
  const fastJsonOk = parseFloat(fastSummary.jsonValidRate) >= 90
  const fastSuccessOk = parseFloat(fastSummary.successRate) >= 95

  console.log('\n═══════════════════════════════════════════════════════════════════════════════')
  console.log(' VERDICT')
  console.log('═══════════════════════════════════════════════════════════════════════════════')
  console.log(` Speedup (fast vs reasoning):  ${speedup}x faster on p50`)
  console.log(` Fast tier success rate:       ${fastSummary.successRate}  ${fastSuccessOk ? '✓' : '✗ (target ≥95%)'}`)
  console.log(` Fast tier JSON validity:      ${fastSummary.jsonValidRate}  ${fastJsonOk ? '✓' : '✗ (target ≥90%)'}`)
  console.log(` Reasoning success rate:       ${reasoningSummary.successRate}`)
  console.log(` Reasoning JSON validity:      ${reasoningSummary.jsonValidRate}`)
  if (fastJsonOk && fastSuccessOk) {
    console.log(' Recommendation:               KEEP fast tier for governance analyze step')
    console.log('                               · Fix metadata label (orchestrator reports "reasoning" but uses fast)')
  } else {
    console.log(' Recommendation:               REVERT to reasoning tier')
    console.log('                               · Fast tier failed reliability thresholds')
  }
  console.log('═══════════════════════════════════════════════════════════════════════════════\n')
}

main().catch((err) => {
  console.error('Benchmark failed:', err)
  process.exit(1)
})
