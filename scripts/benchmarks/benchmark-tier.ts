/**
 * Tier Benchmark — generalized
 *
 * Empirically compares the `fast` (Gemma 4 E4B QAT @ :11432) vs `reasoning`
 * (Qwen 35B MTP @ :11434) tiers for a named graph node, using the EXACT
 * system prompt + Zod schema the orchestrator uses in production.
 *
 * This generalizes scripts/benchmarks/benchmark-governance-tier.ts and adds
 * the Bucket B candidates: access/fulfill, team/decompose, jarvis/synthesize.
 *
 * Methodology:
 *   - Reuse exact orchestrator system prompts + Zod schemas (no paraphrasing)
 *   - N representative queries per graph, M iterations each
 *   - Measure: latency, schema-validity, output size, p50/p95, success rate
 *   - Per-graph verdict: KEEP fast | PROMOTE fast | KEEP reasoning
 *
 * Run from repo root:
 *   npx tsx scripts/benchmarks/benchmark-tier.ts --graph access-fulfill
 *   npx tsx scripts/benchmarks/benchmark-tier.ts --graph access-fulfill,team-decompose,jarvis-synthesize
 *   npx tsx scripts/benchmarks/benchmark-tier.ts --graph all --iters 3
 *
 * Flags:
 *   --graph <name|csv|all>   Graph registry key(s). Default: all
 *   --iters <n>              Iterations per (tier × query). Default: 5
 *   --tiers <csv>            Tiers to benchmark. Default: fast,reasoning
 *
 * Requires SSH tunnel to Blackwell:
 *   ssh -fN -L 11432:localhost:11432 -L 11434:localhost:11434 qin@192.168.1.201
 */

import { z, type ZodSchema } from 'zod'
import { HumanMessage, SystemMessage } from '@langchain/core/messages'
import { getLangChainModel } from '../../packages/core/agents/src/voltagent-config'
import { JarvisResponseSchema, JARVIS_SYSTEM_PROMPT } from '../../packages/core/agents/src/jarvis-schema'

// ─────────────────────────────────────────────────────────────────────────────
// Graph Registry — each entry mirrors the live orchestrator node verbatim.
// ─────────────────────────────────────────────────────────────────────────────

type GraphConfig = {
    name: string
    description: string
    systemPrompt: string
    /** Zod schema for structured output. If null, raw `.invoke()` + JSON.parse. */
    schema: ZodSchema | null
    queries: Array<{ label: string; humanMessage: string }>
    /** Extract per-result counters from parsed output (e.g. steps.length). */
    inspect: (parsed: any) => { primaryCount: number; secondaryCount: number; outputBytes: number }
}

// --- governance/analyze (raw JSON — orchestrator parses manually) ----------
const GOVERNANCE: GraphConfig = {
    name: 'governance-analyze',
    description: 'Governance analyze node — raw JSON output (no withStructuredOutput)',
    systemPrompt:
        'You are a governance analysis agent. Return strict JSON with keys: summary (string), actions (string[]). Keep summary under 240 chars and actions to 3 items max.',
    schema: null,
    queries: [
        { label: 'drift', humanMessage: 'Analyze this governance request and provide concise recommendations:\nData quality drift increased +3.4% in oncology cohorts over the last 7 days. Policy fit score dropped 2 points. What actions should we take this week?' },
        { label: 'breach', humanMessage: 'Analyze this governance request and provide concise recommendations:\nThree threshold breaches detected: exception velocity +18%, access certification SLA missed for 5 assets, and policy override count doubled. Triage.' },
        { label: 'policy', humanMessage: 'Analyze this governance request and provide concise recommendations:\nNew EU AI Act provisions require human-in-the-loop for high-risk decisions. Which Helix policies need updates and what is the rollout sequence?' }
    ],
    inspect: (p: any) => ({
        primaryCount: Array.isArray(p?.actions) ? p.actions.length : 0,
        secondaryCount: typeof p?.summary === 'string' ? p.summary.length : 0,
        outputBytes: Buffer.byteLength(JSON.stringify(p ?? {}), 'utf8')
    })
}

// --- access/fulfill --------------------------------------------------------
// Matches packages/core/agents/src/orchestration/access-graph.ts:54
const ACCESS_FULFILL_SCHEMA = z.object({
    granted: z.boolean(),
    reason: z.string(),
    scope: z.array(z.string())
})

const ACCESS_FULFILL: GraphConfig = {
    name: 'access-fulfill',
    description: 'AccessGraph fulfill node — short structured output (granted/reason/scope)',
    systemPrompt: 'You are the Helix Blackwell Access Controller for identity.',
    schema: ACCESS_FULFILL_SCHEMA,
    queries: [
        { label: 'identity', humanMessage: 'Evaluate access for: User NAN requesting read access to oncology cohort C-2031 for protocol P-117 feasibility analysis.' },
        { label: 'role', humanMessage: 'Evaluate access for: Promote analyst alice@helix.com from Reviewer to Approver on dataset DS-RWE-2024.' },
        { label: 'oncology', humanMessage: 'Evaluate access for: External CRO needs scoped access to deidentified breast cancer ePRO data for 90 days under DUA-2026-04.' }
    ],
    inspect: (p: any) => ({
        primaryCount: Array.isArray(p?.scope) ? p.scope.length : 0,
        secondaryCount: typeof p?.reason === 'string' ? p.reason.length : 0,
        outputBytes: Buffer.byteLength(JSON.stringify(p ?? {}), 'utf8')
    })
}

// --- team/decompose --------------------------------------------------------
// Matches packages/core/agents/src/orchestration/team-graph.ts:38
const TEAM_DECOMPOSE_SCHEMA = z.object({
    steps: z.array(z.object({
        id: z.string(),
        agentId: z.enum(['quality', 'policy', 'access', 'kpi', 'search', 'insights']),
        task: z.string(),
        dependsOn: z.array(z.string()).optional().nullable()
    })),
    reasoning: z.string()
})

const TEAM_DECOMPOSE: GraphConfig = {
    name: 'team-decompose',
    description: 'TeamGraph decompose node — multi-step plan with dependency DAG',
    systemPrompt: 'You are the Team Orchestrator. Decompose directives into parallelizable agent tasks.',
    schema: TEAM_DECOMPOSE_SCHEMA,
    queries: [
        { label: 'launch-readiness', humanMessage: 'Prepare launch-readiness report for oncology asset OncoNova: data quality fitness, policy compliance, KPI baseline, and access certification status. Surface blockers.' },
        { label: 'incident-triage', humanMessage: 'P1 incident: 14 cohorts failed daily quality checks, 3 policy overrides flagged, KPI dashboard frozen. Triage and assign owners.' },
        { label: 'audit-prep', humanMessage: 'Internal audit in 2 weeks: gather evidence of access certifications, policy attestations, data quality SLA adherence, and signal review queue closure rates.' }
    ],
    inspect: (p: any) => ({
        primaryCount: Array.isArray(p?.steps) ? p.steps.length : 0,
        secondaryCount: typeof p?.reasoning === 'string' ? p.reasoning.length : 0,
        outputBytes: Buffer.byteLength(JSON.stringify(p ?? {}), 'utf8')
    })
}

// --- jarvis/synthesize -----------------------------------------------------
// Matches packages/core/agents/src/orchestration/jarvis-graph.ts:84
// Simulates AGENT DATA payload (in prod, this comes from dispatchNode)
const MOCK_AGENT_DATA = JSON.stringify({
    quality: { driftPct: 3.4, failingCohorts: 14, asOf: '2026-06-09T08:00Z' },
    policy: { overrideCount: 6, openExceptions: 12, attestationGap: 3 },
    kpi: { dataValueIndex: 78, monthOverMonth: -4 }
})

const JARVIS_SYNTHESIZE: GraphConfig = {
    name: 'jarvis-synthesize',
    description: 'JarvisGraph synthesize node — multi-card executive summary',
    systemPrompt: JARVIS_SYSTEM_PROMPT,
    schema: JarvisResponseSchema,
    queries: [
        { label: 'briefing', humanMessage: `\n            USER REQUEST: "Give me the morning briefing."\n            AGENT DATA: ${MOCK_AGENT_DATA}\n            Synthesize the most critical 1-3 cards for the CDO. Use executive tone.\n        ` },
        { label: 'action', humanMessage: `\n            USER REQUEST: "What should we do about the cohort failures today?"\n            AGENT DATA: ${MOCK_AGENT_DATA}\n            Synthesize the most critical 1-3 cards for the CDO. Use executive tone.\n        ` },
        { label: 'query', humanMessage: `\n            USER REQUEST: "Which oncology assets are tracking below value baseline?"\n            AGENT DATA: ${MOCK_AGENT_DATA}\n            Synthesize the most critical 1-3 cards for the CDO. Use executive tone.\n        ` }
    ],
    inspect: (p: any) => ({
        primaryCount: Array.isArray(p?.cards) ? p.cards.length : 0,
        secondaryCount: typeof p?.summary === 'string' ? p.summary.length : 0,
        outputBytes: Buffer.byteLength(JSON.stringify(p ?? {}), 'utf8')
    })
}

const GRAPHS: Record<string, GraphConfig> = {
    'governance-analyze': GOVERNANCE,
    'access-fulfill': ACCESS_FULFILL,
    'team-decompose': TEAM_DECOMPOSE,
    'jarvis-synthesize': JARVIS_SYNTHESIZE
}

// ─────────────────────────────────────────────────────────────────────────────
// Harness
// ─────────────────────────────────────────────────────────────────────────────

type TierName = 'fast' | 'reasoning'

type RunResult = {
    graph: string
    tier: TierName
    query: string
    iteration: number
    latencyMs: number
    ok: boolean
    schemaValid: boolean
    primaryCount: number
    secondaryCount: number
    outputBytes: number
    error?: string
}

function parseRawJson(content: unknown): { ok: boolean; parsed: any } {
    const raw = typeof content === 'string'
        ? content
        : Array.isArray(content)
            ? content.map((p: any) => (typeof p === 'string' ? p : p?.text ?? '')).join('')
            : ''
    try {
        const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim()
        return { ok: true, parsed: JSON.parse(cleaned) }
    } catch {
        return { ok: false, parsed: null }
    }
}

async function runOne(graph: GraphConfig, tier: TierName, query: { label: string; humanMessage: string }, iter: number): Promise<RunResult> {
    const base: RunResult = {
        graph: graph.name,
        tier,
        query: query.label,
        iteration: iter,
        latencyMs: 0,
        ok: false,
        schemaValid: false,
        primaryCount: 0,
        secondaryCount: 0,
        outputBytes: 0
    }
    const model = getLangChainModel(tier)
    if (!model) return { ...base, error: `${tier} model unavailable` }

    const messages = [new SystemMessage(graph.systemPrompt), new HumanMessage(query.humanMessage)]
    const start = Date.now()
    try {
        if (graph.schema) {
            const structured = (model as any).withStructuredOutput(graph.schema)
            const result = await structured.invoke(messages)
            const latencyMs = Date.now() - start
            // withStructuredOutput throws on invalid output, so reaching here = schemaValid
            const counters = graph.inspect(result)
            return { ...base, latencyMs, ok: true, schemaValid: true, ...counters }
        } else {
            const response = await model.invoke(messages)
            const latencyMs = Date.now() - start
            const { ok: jsonOk, parsed } = parseRawJson(response.content)
            const counters = jsonOk ? graph.inspect(parsed) : { primaryCount: 0, secondaryCount: 0, outputBytes: Buffer.byteLength(String(response.content ?? ''), 'utf8') }
            return { ...base, latencyMs, ok: true, schemaValid: jsonOk, ...counters }
        }
    } catch (err) {
        return { ...base, latencyMs: Date.now() - start, error: err instanceof Error ? err.message : String(err) }
    }
}

function pct(arr: number[], p: number): number {
    if (arr.length === 0) return 0
    const sorted = [...arr].sort((a, b) => a - b)
    const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))
    return sorted[idx]
}

function summarize(graph: string, tier: TierName, results: RunResult[]) {
    const okResults = results.filter((r) => r.ok)
    const latencies = okResults.map((r) => r.latencyMs)
    const successRate = (okResults.length / Math.max(1, results.length)) * 100
    const schemaValidRate = (okResults.filter((r) => r.schemaValid).length / Math.max(1, okResults.length)) * 100
    return {
        graph,
        tier,
        n: results.length,
        successRate: successRate.toFixed(1) + '%',
        schemaValidRate: schemaValidRate.toFixed(1) + '%',
        latencyP50ms: Math.round(pct(latencies, 50)),
        latencyP95ms: Math.round(pct(latencies, 95)),
        latencyMeanMs: latencies.length ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length) : 0,
        avgPrimary: (okResults.reduce((s, r) => s + r.primaryCount, 0) / Math.max(1, okResults.length)).toFixed(1),
        avgSecondary: Math.round(okResults.reduce((s, r) => s + r.secondaryCount, 0) / Math.max(1, okResults.length)),
        avgOutputBytes: Math.round(okResults.reduce((s, r) => s + r.outputBytes, 0) / Math.max(1, okResults.length))
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// CLI args
// ─────────────────────────────────────────────────────────────────────────────

function parseArgs() {
    const argv = process.argv.slice(2)
    const get = (flag: string, fallback: string): string => {
        const idx = argv.findIndex((a) => a === flag || a.startsWith(flag + '='))
        if (idx < 0) return fallback
        const eq = argv[idx].split('=')
        if (eq.length === 2) return eq[1]
        return argv[idx + 1] ?? fallback
    }

    const graphArg = get('--graph', 'all')
    const itersArg = get('--iters', '5')
    const tiersArg = get('--tiers', 'fast,reasoning')

    const graphs = graphArg === 'all'
        ? Object.keys(GRAPHS)
        : graphArg.split(',').map((g) => g.trim()).filter(Boolean)

    for (const g of graphs) {
        if (!GRAPHS[g]) {
            console.error(`Unknown graph: '${g}'. Available: ${Object.keys(GRAPHS).join(', ')}`)
            process.exit(2)
        }
    }

    const iters = Math.max(1, parseInt(itersArg, 10) || 5)
    const tiers = tiersArg.split(',').map((t) => t.trim()).filter((t): t is TierName => t === 'fast' || t === 'reasoning')

    return { graphs, iters, tiers }
}

// ─────────────────────────────────────────────────────────────────────────────
// Main
// ─────────────────────────────────────────────────────────────────────────────

async function benchmarkGraph(graphKey: string, iters: number, tiers: TierName[]) {
    const graph = GRAPHS[graphKey]
    console.log('\n═══════════════════════════════════════════════════════════════════════════════')
    console.log(` GRAPH: ${graph.name}`)
    console.log(` ${graph.description}`)
    console.log('═══════════════════════════════════════════════════════════════════════════════')
    console.log(` Queries: ${graph.queries.length}  ·  Iterations/query: ${iters}  ·  Total per tier: ${graph.queries.length * iters}`)
    console.log(` Schema:  ${graph.schema ? 'withStructuredOutput (Zod)' : 'raw JSON.parse'}`)
    console.log('───────────────────────────────────────────────────────────────────────────────')

    const allResults: RunResult[] = []

    // Warm-up
    console.log('\n[warmup] one call per tier (excluded)...')
    for (const tier of tiers) {
        const w = await runOne(graph, tier, graph.queries[0], 0)
        console.log(`  ${tier.padEnd(10)} warmup: ${w.ok ? 'ok' : 'FAILED'} ${w.latencyMs}ms${w.error ? ' · ' + w.error : ''}`)
    }

    for (const tier of tiers) {
        console.log(`\n[${tier}] running ${graph.queries.length * iters} iterations...`)
        for (const q of graph.queries) {
            for (let i = 1; i <= iters; i++) {
                const r = await runOne(graph, tier, q, i)
                allResults.push(r)
                process.stdout.write(`  ${tier.padEnd(10)} ${q.label.padEnd(18)} iter ${i}/${iters}: ${r.ok ? `${String(r.latencyMs).padStart(5)}ms schema=${r.schemaValid ? 'Y' : 'N'} primary=${r.primaryCount} bytes=${r.outputBytes}` : `FAILED · ${r.error}`}\n`)
            }
        }
    }

    console.log('\n[' + graph.name + '] SUMMARY')
    const summaries = tiers.map((t) => summarize(graph.name, t, allResults.filter((r) => r.tier === t)))
    console.table(summaries)

    console.log('\n[' + graph.name + '] Per-query breakdown:')
    for (const q of graph.queries) {
        const rows = tiers.map((t) => summarize(graph.name, t, allResults.filter((r) => r.tier === t && r.query === q.label)))
        console.log(`\n  [${q.label}]`)
        console.table(rows)
    }

    // Verdict
    if (tiers.includes('fast') && tiers.includes('reasoning')) {
        const fast = summaries.find((s) => s.tier === 'fast')!
        const reasoning = summaries.find((s) => s.tier === 'reasoning')!
        const speedup = reasoning.latencyP50ms > 0 ? (reasoning.latencyP50ms / Math.max(1, fast.latencyP50ms)).toFixed(2) : 'n/a'
        const fastSchemaOk = parseFloat(fast.schemaValidRate) >= 90
        const fastSuccessOk = parseFloat(fast.successRate) >= 95
        const fastFaster = fast.latencyP50ms < reasoning.latencyP50ms

        console.log('\n[' + graph.name + '] VERDICT')
        console.log(` Speedup (fast vs reasoning):  ${speedup}x on p50`)
        console.log(` Fast tier success rate:       ${fast.successRate}  ${fastSuccessOk ? '✓' : '✗ (target ≥95%)'}`)
        console.log(` Fast tier schema validity:    ${fast.schemaValidRate}  ${fastSchemaOk ? '✓' : '✗ (target ≥90%)'}`)
        console.log(` Reasoning success rate:       ${reasoning.successRate}`)
        console.log(` Reasoning schema validity:    ${reasoning.schemaValidRate}`)
        let recommendation: string
        if (fastSchemaOk && fastSuccessOk && fastFaster) {
            recommendation = `PROMOTE to fast tier — meets reliability bar AND is faster`
        } else if (fastSchemaOk && fastSuccessOk) {
            recommendation = `KEEP reasoning — fast meets reliability bar but is not faster`
        } else {
            recommendation = `KEEP reasoning — fast tier failed reliability threshold`
        }
        console.log(` Recommendation:               ${recommendation}`)
    }

    return allResults
}

async function main() {
    const { graphs, iters, tiers } = parseArgs()

    console.log('\n═══════════════════════════════════════════════════════════════════════════════')
    console.log(' TIER BENCHMARK')
    console.log('═══════════════════════════════════════════════════════════════════════════════')
    console.log(` Time:    ${new Date().toISOString()}`)
    console.log(` Graphs:  ${graphs.join(', ')}`)
    console.log(` Tiers:   ${tiers.join(', ')}`)
    console.log(` Iters:   ${iters}`)
    console.log(` Env:     OLLAMA_BASE_URL=${process.env.OLLAMA_BASE_URL || '(default)'}`)
    console.log(`          OLLAMA_FAST_URL=${process.env.OLLAMA_FAST_URL || '(default)'}`)
    console.log(`          OLLAMA_FAST_MODEL=${process.env.OLLAMA_FAST_MODEL || '(default)'}`)
    console.log(`          OLLAMA_REASONING_MODEL=${process.env.OLLAMA_REASONING_MODEL || '(default)'}`)

    for (const g of graphs) {
        await benchmarkGraph(g, iters, tiers)
    }

    console.log('\n═══════════════════════════════════════════════════════════════════════════════')
    console.log(' DONE')
    console.log('═══════════════════════════════════════════════════════════════════════════════\n')
}

main().catch((err) => {
    console.error('Benchmark failed:', err)
    process.exit(1)
})
