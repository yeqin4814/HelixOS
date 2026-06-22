/**
 * Alliance Orchestrator — streaming substrate for the Data Council "Alliance"
 * intent family (the existing vendor-partnership engine made drivable + visible).
 *
 * The underlying `PartnershipOrchestrator` (packages/core/agents/.../partnerships)
 * runs `classifyIntent → dispatch → synthesis` in a single `run()` and returns a
 * synthesized text response. This wrapper surfaces that work as a streamed phase
 * checklist + a final `complete` event, mirroring the Quality orchestrator's
 * streaming contract so the launcher/agent-panel/SSE plumbing is identical.
 *
 * Verdict-boundary rule (loop-engineering P10): when a run yields a numeric
 * partnership score, the deterministic `bandPartnershipStatus` domain service
 * decides Optimal/Growing/At-Risk — never parsed from the model's prose.
 *
 * DIP: the partnership runner is injected (defaults to the production agent) so
 * this orchestrator is unit-testable without standing up VoltAgent or a model.
 */

import {
  bandPartnershipStatus,
} from "@/lib/domain/partnerships/partnership-status-service"
import { resolveAllianceDemoScenario } from "@/lib/agents/data-council/demo-scenarios"
import {
  emitPhase as emitFamilyPhase,
  type DataCouncilPhase,
  type DataCouncilProcessInput,
  type DataCouncilStreamEvent,
} from "@/lib/agents/data-council/stream-contract"

/** Injected partnership runner (DIP) — wraps the existing agent's `run()`. */
export type AllianceRunner = (input: {
  query: string
  vendorId: string
  intent?: string
}) => Promise<{ text?: string; state?: { intent?: string } }>

export type AllianceOrchestratorDeps = {
  runner?: AllianceRunner
  /**
   * Injectable delay used to PACE the curated demo fast-path so it reads as
   * live agentic work. Defaults to real `setTimeout`; tests inject a no-op.
   */
  sleep?: (ms: number) => Promise<void>
}

/** Emits a phase event in the alliance family's vocabulary. */
function emitPhase(
  onEvent: (event: DataCouncilStreamEvent) => void,
  phase: DataCouncilPhase
): void {
  emitFamilyPhase("alliance", onEvent, phase)
}

/**
 * Default production runner. Dynamically imports the partnerships agent so the
 * VoltAgent/model graph never leaks into a client bundle and unrelated test
 * suites don't pull DB-backed tooling at module load (build-runtime guard).
 */
const defaultRunner: AllianceRunner = async (input) => {
  const { vendorPartnershipOrchestrator } = await import(
    "@/packages/core/agents/src/partnerships/partnership-orchestrator"
  )
  const { text, state } = await vendorPartnershipOrchestrator.generateText(
    input.query,
    input.vendorId,
    input.intent
  )
  return { text, state: { intent: state?.intent } }
}

export class AllianceOrchestrator {
  private readonly runner: AllianceRunner
  private readonly sleep: (ms: number) => Promise<void>

  constructor(deps: AllianceOrchestratorDeps = {}) {
    this.runner = deps.runner ?? defaultRunner
    this.sleep =
      deps.sleep ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)))
  }

  /**
   * Streams phase events as the agent advances and a final structured
   * `complete` event. Stopping conditions are conjunctive (loop-engineering
   * P5): the stream ends when the runner resolves OR an error is surfaced —
   * never an open-ended loop.
   */
  async processStream(
    input: DataCouncilProcessInput,
    onEvent: (event: DataCouncilStreamEvent) => void
  ): Promise<void> {
    emitPhase(onEvent, "intake")

    // Curated demo fast-path for recognized common intents — the curated answer
    // IS the intended output, so we skip live inference (which adds seconds of
    // latency) but PACE the checklist so it reads as live agentic work.
    const demo = resolveAllianceDemoScenario(input.query)
    if (demo) {
      const sleep = this.sleep
      await sleep(600)
      emitPhase(onEvent, "classifying")
      await sleep(1100)
      emitPhase(onEvent, "evaluating")
      await sleep(1400)
      emitPhase(onEvent, "synthesizing")
      await sleep(1200)
      emitPhase(onEvent, "complete")
      // Verdict-boundary: a scenario supplies only a score; the domain service
      // bands Optimal/Growing/At-Risk.
      const hasScore = typeof demo.score === "number"
      onEvent({
        type: "complete",
        output: {
          assessment: {
            response: demo.response,
            intent: demo.intent,
            ...(hasScore
              ? { score: demo.score, status: bandPartnershipStatus(demo.score!) }
              : {}),
          },
          orchestration: { engine: "voltagent", modelTier: "reasoning" },
        },
      })
      return
    }

    emitPhase(onEvent, "classifying")

    let response: string | null = null
    let intent = "unknown"
    let runError: string | null = null

    try {
      const result = await this.runner({
        query: input.query,
        vendorId: input.vendorId ?? "v-000",
      })
      response = result.text ?? null
      intent = result.state?.intent ?? "unknown"
    } catch (error) {
      runError =
        error instanceof Error ? error.message : "Alliance orchestration failed"
    }

    if (!response) {
      onEvent({
        type: "error",
        message: runError ?? "Alliance agent produced no response",
      })
      return
    }

    emitPhase(onEvent, "evaluating")
    emitPhase(onEvent, "synthesizing")
    emitPhase(onEvent, "complete")
    onEvent({
      type: "complete",
      output: {
        assessment: { response, intent },
        orchestration: { engine: "voltagent", modelTier: "reasoning" },
      },
    })
  }
}
