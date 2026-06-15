/**
 * Portfolio Strategy Orchestrator — streaming substrate for the Data Council
 * "Portfolio" intent family (the Thrift / duplicate-spend Auditor). Data Council C2.
 *
 * Mirrors `AllianceOrchestrator`'s streaming contract EXACTLY — it emits the same
 * `DataCouncilStreamEvent` shape (phase / complete / error) and a
 * `DataCouncilProcessOutput` complete payload — so the existing SSE client, hook,
 * and agent panel render it with ZERO changes. The complete `intent` is
 * `"portfolio_audit"` and `response` is the synthesized interception narrative.
 *
 * Verdict-boundary rule (loop-engineering P10): the intercept/proceed decision
 * is made by the deterministic `auditDataRequest` domain service — NEVER by the
 * model or parsed from prose. The orchestrator only narrates the decision.
 *
 * DIP: the ledger loader is injected (defaults to a DB-backed loader via dynamic
 * import) so this orchestrator is unit-testable without a database.
 */

import {
  auditDataRequest,
  type DataRequest,
  type LicenseRecord,
  type PortfolioAuditResult,
} from "@/lib/domain/partnerships/portfolio-auditor"
import {
  resolvePortfolioDemoScenario,
  classifyPortfolioIntent,
} from "@/lib/agents/data-council/portfolio-demo-scenarios"
import {
  clarifyFitRequest,
  assessFfpGap,
  type FitRequest,
  type FfpGapResult,
} from "@/lib/domain/partnerships/ffp-intake"
import {
  analyzeTaCoverage,
  type TaCoverageReport,
} from "@/lib/domain/partnerships/ta-coverage"
import {
  buildDataStrategyBoard,
  type DataStrategyBoard,
} from "@/lib/domain/partnerships/data-strategy"
import { FFP_USABILITY_THRESHOLD } from "@/lib/domain/partnerships/unmet-need-index"
import {
  emitPhase as emitFamilyPhase,
  type DataCouncilPhase,
  type DataCouncilStreamEvent,
} from "@/lib/agents/data-council/stream-contract"

/** Loads the enterprise license ledger (DIP — injected for tests). */
export type PortfolioLedgerLoader = () => Promise<LicenseRecord[]>

export type PortfolioProcessInput = {
  query: string
  threadId: string
  userId: string
  /**
   * A structured data request to audit. The demo fast-path supplies its own;
   * for live audits the caller provides this. When absent and no demo matches,
   * the orchestrator surfaces an error (cannot audit without a request).
   */
  request?: DataRequest
}

export type PortfolioOrchestratorDeps = {
  loader?: PortfolioLedgerLoader
  /** Injectable pacing delay; defaults to real setTimeout, tests inject no-op. */
  sleep?: (ms: number) => Promise<void>
}

/** Emits a phase event in the portfolio family's vocabulary. */
function emitPhase(
  onEvent: (event: DataCouncilStreamEvent) => void,
  phase: DataCouncilPhase
): void {
  emitFamilyPhase("portfolio", onEvent, phase)
}

/**
 * Default production ledger loader. Dynamically imports the DB layer so the
 * database never leaks into a client bundle and unrelated test suites don't pull
 * DB-backed modules at load (build-runtime guard).
 */
const defaultLoader: PortfolioLedgerLoader = async () => {
  const { loadLicenseLedger } = await import(
    "@/lib/services/partnership/license-ledger"
  )
  return loadLicenseLedger()
}

const fmtUSD = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })

/** Synthesizes the operator-facing narrative from the deterministic audit. */
function narrate(request: DataRequest, result: PortfolioAuditResult): string {
  if (result.decision === "intercept" && result.match) {
    return [
      `Interception: ${fmtUSD(result.estimatedSavings)} duplicate spend avoided.`,
      result.findings.join(" "),
      `Recommended action: deny the external purchase, issue an access token to ${result.match.license.assetFqn}, and deliver the pre-computed cohort matching "${request.label}".`,
    ].join(" ")
  }
  return [
    `Proceed: no shareable internal asset covers "${request.label}".`,
    result.findings.join(" "),
  ].join(" ")
}

const TA_LABEL: Record<FitRequest["ta"], string> = {
  oncology: "Oncology",
  immunology: "Immunology",
  cardiovascular: "Cardiovascular",
  "rare-disease": "Rare Disease",
}

const USE_CASE_LABEL: Record<FitRequest["useCase"], string> = {
  "synthetic-control-arm": "synthetic control arm",
  "hcp-segmentation": "HCP segmentation",
  "rwe-safety": "RWE safety monitoring",
  "natural-history": "natural history study",
}

/**
 * Synthesizes the FFP-intake narrative. The verdict + score are quoted verbatim
 * from quality's `assessFfpGap` result (verdict boundary); only the framing and
 * recommendation are composed here.
 */
function narrateFfp(request: FitRequest, gap: FfpGapResult | null): string {
  const ta = TA_LABEL[request.ta]
  const useCase = USE_CASE_LABEL[request.useCase]
  const lead = request.inferredUseCase
    ? `Interpreting "${request.rawQuery}" as a ${useCase} need. `
    : ""

  if (!gap) {
    return `${lead}No internal fit measurement exists for ${ta} ${useCase} — treat availability as zero and source externally.`
  }

  const parts = [
    `${lead}/quality scores ${ta} ${useCase} fit at ${gap.score}/100 — ${gap.verdict}.`,
  ]
  if (gap.gateReason) parts.push(`Gate: ${gap.gateReason}.`)
  if (gap.weakest.length > 0) {
    parts.push(`Gap drivers: ${gap.weakest.join(", ")}.`)
  }
  // Recommendation keys off quality's VERDICT (the delegated authority), never
  // the display-only weak-dimension flag — a gate-induced UNFIT can have all
  // dimensions above the attention bar, so `weakest` is not a verdict proxy.
  if (gap.verdict === "UNFIT") {
    parts.push(
      `Recommended action: this asset is not usable for the use case — remediate the gap${
        gap.gateReason ? " / regulatory gate" : ""
      } or evaluate an external vendor before relying on it.`
    )
  } else if (gap.weakest.length > 0) {
    parts.push(
      `Recommended action: strengthen these dimensions to lift the asset out of conditional use.`
    )
  } else {
    parts.push(
      `This asset passes the bar — deploy an internal access campaign to stop external shopping.`
    )
  }
  return parts.join(" ")
}

/**
 * Synthesizes the TA-coverage narrative from the deterministic `analyzeTaCoverage`
 * report. The ranking, bands, and feeds are all decided in the domain service;
 * this only renders them (verdict boundary).
 */
function narrateTa(report: TaCoverageReport): string {
  const top = report.gaps[0]
  const parts: string[] = []
  if (top) {
    parts.push(
      `Top unmet need: ${TA_LABEL[top.ta]} ${USE_CASE_LABEL[top.useCase]} — ${top.band} (UNI ${top.uni.toFixed(2)}).`
    )
  }
  const ranked = report.gaps
    .slice(0, 4)
    .map((g) => `${TA_LABEL[g.ta]} ${g.band} (UNI ${g.uni.toFixed(2)})`)
    .join("; ")
  if (ranked) parts.push(`Ranked board: ${ranked}.`)
  if (report.thresholdFailures.length > 0) {
    parts.push(
      `${report.thresholdFailures.length} need(s) fail the ${Math.round(FFP_USABILITY_THRESHOLD * 100)}% FFP usability bar — availability treated as 0.`
    )
  }
  if (report.crossBrand.length > 0) {
    const b = report.crossBrand[0]
    parts.push(
      `Cross-brand: ${b.brands.length} brands independently request ${b.modality.toUpperCase()} in ${b.region.toUpperCase()} — bundle the procurement.`
    )
  }
  if (report.foresight.length > 0) {
    parts.push(`Foresight: ${report.foresight[0].message}`)
  }
  return parts.join(" ")
}

/**
 * Synthesizes the Data Strategy narrative from the fused board. The board, its
 * KPIs, and every per-need verdict are decided in `buildDataStrategyBoard`
 * (which carries each engine's output verbatim); this only renders them
 * (verdict boundary — no recompute, no prose-derived decisions).
 */
function narrateStrategy(board: DataStrategyBoard): string {
  const { kpis, needs } = board
  const parts: string[] = [
    `Data Strategy board: ${kpis.totalNeeds} unmet need(s), ${kpis.criticalCount} critical, ${fmtUSD(kpis.duplicateSpendRisk)} avoidable duplicate spend, ${Math.round(kpis.coveredShare * 100)}% covered.`,
  ]
  const top = needs[0]
  if (top) {
    const reuse =
      top.audit?.decision === "intercept" && top.audit.match
        ? ` — reuse ${top.audit.match.license.assetFqn} to avoid ${fmtUSD(top.audit.estimatedSavings)}`
        : ""
    parts.push(
      `Top priority: ${TA_LABEL[top.ta]} ${USE_CASE_LABEL[top.useCase]} — ${top.band} (UNI ${top.uni.toFixed(2)})${reuse}.`
    )
  }
  const intercepts = needs.filter((n) => n.audit?.decision === "intercept")
  if (intercepts.length > 0) {
    parts.push(
      `${intercepts.length} need(s) can be met by reusing an existing license instead of buying — intercept the spend.`
    )
  }
  return parts.join(" ")
}

export class PortfolioStrategyOrchestrator {
  private readonly loader: PortfolioLedgerLoader
  private readonly sleep: (ms: number) => Promise<void>

  constructor(deps: PortfolioOrchestratorDeps = {}) {
    this.loader = deps.loader ?? defaultLoader
    this.sleep =
      deps.sleep ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)))
  }

  /**
   * Streams phase events as a sub-agent advances, then a final `complete` event.
   * Thin classify→dispatch switch: a structured `request` always means an audit;
   * otherwise the deterministic classifier picks the triad sub-agent and each
   * sub-flow owns one method. Stopping conditions are conjunctive (P5): the
   * stream ends on `complete` OR an `error` — never an open-ended loop.
   */
  async processStream(
    input: PortfolioProcessInput,
    onEvent: (event: DataCouncilStreamEvent) => void
  ): Promise<void> {
    emitPhase(onEvent, "intake")

    if (input.request) {
      await this.streamPortfolioAudit(input, onEvent)
      return
    }

    const intent = classifyPortfolioIntent(input.query)
    switch (intent) {
      case "ffp":
        await this.streamFfpIntake(input, onEvent)
        return
      case "ta":
        await this.streamTaCoverage(onEvent)
        return
      case "audit":
        await this.streamPortfolioAudit(input, onEvent)
        return
      case "strategy":
        await this.streamDataStrategy(onEvent)
        return
      default:
        onEvent({
          type: "error",
          message:
            "Portfolio query did not resolve to a known sub-intent (audit, fit-for-purpose, or TA coverage).",
        })
    }
  }

  /**
   * Duplicate-spend audit sub-flow. Curated demo fast-path runs the deterministic
   * auditor over a seeded scenario; a live structured `request` is scored against
   * the injected ledger. Verdict boundary: `auditDataRequest` decides.
   */
  private async streamPortfolioAudit(
    input: PortfolioProcessInput,
    onEvent: (event: DataCouncilStreamEvent) => void
  ): Promise<void> {
    // Curated demo fast-path — the scenario carries both the request and a
    // seeded ledger, so we skip the live loader but PACE the checklist.
    const demo = resolvePortfolioDemoScenario(input.query)
    if (demo) {
      const sleep = this.sleep
      await sleep(600)
      emitPhase(onEvent, "classifying")
      await sleep(1100)
      emitPhase(onEvent, "evaluating")
      await sleep(1500)
      // Verdict boundary: the deterministic auditor decides intercept/proceed.
      const result = auditDataRequest(demo.request, demo.licenses)
      emitPhase(onEvent, "synthesizing")
      await sleep(1200)
      emitPhase(onEvent, "complete")
      onEvent({
        type: "complete",
        output: {
          assessment: {
            response: narrate(demo.request, result),
            intent: "portfolio_audit",
          },
          orchestration: { engine: "voltagent", modelTier: "reasoning" },
        },
      })
      return
    }

    // Live audit requires a structured request to score against the ledger.
    if (!input.request) {
      onEvent({
        type: "error",
        message:
          "Portfolio audit needs a data request (label, fingerprint, estimated cost) to evaluate against the ledger.",
      })
      return
    }

    emitPhase(onEvent, "classifying")

    let licenses: LicenseRecord[]
    try {
      licenses = await this.loader()
    } catch (error) {
      onEvent({
        type: "error",
        message:
          error instanceof Error ? error.message : "Failed to load the license ledger",
      })
      return
    }

    emitPhase(onEvent, "evaluating")
    // Verdict boundary: deterministic decision from the domain service.
    const result = auditDataRequest(input.request, licenses)
    emitPhase(onEvent, "synthesizing")
    emitPhase(onEvent, "complete")
    onEvent({
      type: "complete",
      output: {
        assessment: {
          response: narrate(input.request, result),
          intent: "portfolio_audit",
        },
        orchestration: { engine: "voltagent", modelTier: "reasoning" },
      },
    })
  }

  /**
   * FFP intake sub-flow: clarify the request, then delegate the fitness verdict
   * to `/quality` (via `assessFfpGap`). Single-turn — a missing therapeutic area
   * yields a clarification prompt (not an error) so the intake stays conversational.
   */
  private async streamFfpIntake(
    input: PortfolioProcessInput,
    onEvent: (event: DataCouncilStreamEvent) => void
  ): Promise<void> {
    const sleep = this.sleep
    await sleep(600)
    emitPhase(onEvent, "classifying")
    await sleep(1100)

    const clarified = clarifyFitRequest(input.query)
    emitPhase(onEvent, "evaluating")
    await sleep(1500)

    const response =
      "needsClarification" in clarified
        ? clarified.prompt
        : // Verdict boundary: quality decides FIT/CONDITIONAL/UNFIT inside assessFfpGap.
          narrateFfp(clarified, assessFfpGap(clarified))

    emitPhase(onEvent, "synthesizing")
    await sleep(1200)
    emitPhase(onEvent, "complete")
    onEvent({
      type: "complete",
      output: {
        assessment: { response, intent: "ffp_intake" },
        orchestration: { engine: "voltagent", modelTier: "reasoning" },
      },
    })
  }

  /**
   * TA-coverage sub-flow: builds the ranked unmet-need board + the three insight
   * feeds via the deterministic `analyzeTaCoverage` (which delegates FFP to
   * `/quality`). The ranking is computed in code; narration only renders it.
   */
  private async streamTaCoverage(
    onEvent: (event: DataCouncilStreamEvent) => void
  ): Promise<void> {
    const sleep = this.sleep
    await sleep(600)
    emitPhase(onEvent, "classifying")
    await sleep(1100)
    emitPhase(onEvent, "evaluating")
    await sleep(1500)
    // Verdict boundary: the UNI ranking + bands are decided in the domain service.
    const report = analyzeTaCoverage()
    emitPhase(onEvent, "synthesizing")
    await sleep(1200)
    emitPhase(onEvent, "complete")
    onEvent({
      type: "complete",
      output: {
        assessment: { response: narrateTa(report), intent: "ta_coverage" },
        orchestration: { engine: "voltagent", modelTier: "reasoning" },
      },
    })
  }

  /**
   * Data Strategy sub-flow: builds the demand-first fusion board
   * (`buildDataStrategyBoard`) against the LIVE license ledger (loaded via the
   * injected loader — same path the live audit uses), then narrates the KPIs +
   * top need. The reuse/intercept verdicts in the board depend on the real
   * licenses, so a ledger load failure is surfaced as an error (no complete).
   * Verdict boundary: the board decides; `narrateStrategy` only renders.
   */
  private async streamDataStrategy(
    onEvent: (event: DataCouncilStreamEvent) => void
  ): Promise<void> {
    const sleep = this.sleep
    await sleep(600)
    emitPhase(onEvent, "classifying")
    await sleep(1100)

    let licenses: LicenseRecord[]
    try {
      licenses = await this.loader()
    } catch (error) {
      onEvent({
        type: "error",
        message:
          error instanceof Error ? error.message : "Failed to load the license ledger",
      })
      return
    }

    emitPhase(onEvent, "evaluating")
    await sleep(1500)
    // Verdict boundary: the fused board (UNI ranking + per-need audit/ROI) is
    // decided in the domain read-model; narration only renders it.
    const board = buildDataStrategyBoard({ licenses })
    emitPhase(onEvent, "synthesizing")
    await sleep(1200)
    emitPhase(onEvent, "complete")
    onEvent({
      type: "complete",
      output: {
        assessment: { response: narrateStrategy(board), intent: "data_strategy" },
        orchestration: { engine: "voltagent", modelTier: "reasoning" },
      },
    })
  }
}
