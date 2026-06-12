/**
 * Protocol streaming orchestrator (Slice 1).
 *
 * Wraps the existing one-shot LangGraph `ProtocolOrchestrator.process()`
 * (packages/core/agents/src/protocol-engine/orchestrator.ts) WITHOUT rewriting
 * it. Adds:
 *  - a demo-first fast path for recognized authoring intents (graph skipped),
 *  - phase / tool-call / delta streaming so the self-correction loop is visible,
 *  - an injectable `sleep` for demo pacing + deterministic tests (DIP).
 *
 * Stopping conditions are conjunctive (loop-engineering P5): the stream ends
 * when the demo sequence finishes OR the graph resolves OR an error surfaces —
 * never an open-ended loop. The bounded ≤3 refinement loop lives in the graph.
 */

import {
  PROTOCOL_PHASE_LABELS,
  protocolPhaseStep,
  type ProtocolPhase,
  type ProtocolProcessInput,
  type ProtocolProcessOutput,
  type ProtocolStreamEvent,
} from "@/lib/agents/protocol/protocol-types"
import { resolveProtocolDemoScenario } from "@/lib/agents/protocol/protocol-demo-scenarios"
import { deriveInitialLifecycle, countCriticalFindings } from "@helix/protocol"

/** Minimal contract for the wrapped graph — keeps this unit-testable (DIP). */
export interface ProtocolGraph {
  process(params: { draft: string; threadId: string }): Promise<{
    status?: string
    qualityScore?: number
    iterations?: number
    draft_content?: string
    pico?: unknown
    audit_notes?: string[]
    studyType?: string
    methodology?: string
  }>
}

/**
 * Lazily resolves the real LangGraph orchestrator via dynamic import (mirrors
 * the Quality orchestrator's isolation): LangGraph is never statically imported
 * — so it can't leak into a client bundle — and is constructed only when the
 * live path actually runs, never on the demo fast path.
 */
export type ProtocolGraphProvider = () => Promise<ProtocolGraph>

const defaultGraphProvider: ProtocolGraphProvider = async () => {
  const { ProtocolOrchestrator } = await import(
    "@/packages/core/agents/src/protocol-engine/orchestrator"
  )
  return new ProtocolOrchestrator() as unknown as ProtocolGraph
}

export type ProtocolStreamOrchestratorDeps = {
  /** A graph instance (tests) or a lazy provider (production default). */
  graph?: ProtocolGraph | ProtocolGraphProvider
  sleep?: (ms: number) => Promise<void>
}

function emitPhase(
  onEvent: (e: ProtocolStreamEvent) => void,
  phase: ProtocolPhase
): void {
  onEvent({
    type: "phase",
    phase,
    step: protocolPhaseStep(phase),
    label: PROTOCOL_PHASE_LABELS[phase],
  })
}

function picoToSummary(pico: unknown): string {
  if (pico && typeof pico === "object" && "summary" in pico) {
    const s = (pico as { summary?: unknown }).summary
    if (typeof s === "string") return s
  }
  return ""
}

export class ProtocolStreamOrchestrator {
  private readonly graphProvider: ProtocolGraphProvider
  private graphInstance: ProtocolGraph | null = null
  private readonly sleep: (ms: number) => Promise<void>

  constructor(deps: ProtocolStreamOrchestratorDeps = {}) {
    // An injected object becomes a resolved provider (tests); otherwise the
    // default lazy dynamic-import provider is used (production).
    if (typeof deps.graph === "function") {
      this.graphProvider = deps.graph
    } else if (deps.graph) {
      const injected = deps.graph
      this.graphProvider = async () => injected
    } else {
      this.graphProvider = defaultGraphProvider
    }
    this.sleep = deps.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)))
  }

  /** Memoized graph resolution — the provider runs at most once per instance. */
  private async resolveGraph(): Promise<ProtocolGraph> {
    if (!this.graphInstance) {
      this.graphInstance = await this.graphProvider()
    }
    return this.graphInstance
  }

  async processStream(
    input: ProtocolProcessInput,
    onEvent: (event: ProtocolStreamEvent) => void
  ): Promise<void> {
    // One error boundary for both paths (loop-engineering P5): any throw —
    // demo pacing or live graph — surfaces a single structured `error` event.
    try {
      await this.runStream(input, onEvent)
    } catch (error) {
      onEvent({
        type: "error",
        message: error instanceof Error ? error.message : "Protocol orchestration failed",
      })
    }
  }

  private async runStream(
    input: ProtocolProcessInput,
    onEvent: (event: ProtocolStreamEvent) => void
  ): Promise<void> {
    emitPhase(onEvent, "intake")

    const demo = resolveProtocolDemoScenario(input.query)
    if (demo) {
      const sleep = this.sleep
      await sleep(500)
      emitPhase(onEvent, "planning")
      await sleep(700)
      onEvent({ type: "tool-call", name: "tte-framework", detail: "Deriving PICO + estimand" })
      emitPhase(onEvent, "researching")
      await sleep(700)
      onEvent({ type: "tool-call", name: "evidence-librarian", detail: "Grounding in prior protocols" })
      emitPhase(onEvent, "drafting")
      await sleep(800)
      for (const token of demo.draft.slice(0, 240).split(" ")) {
        onEvent({ type: "delta", token: token + " " })
        await sleep(40)
      }
      emitPhase(onEvent, "critique")
      await sleep(700)
      onEvent({ type: "tool-call", name: "integrity-auditor", detail: `${demo.findings.length} findings` })
      emitPhase(onEvent, "validating")
      await sleep(700)
      emitPhase(onEvent, "complete")
      const output: ProtocolProcessOutput = {
        draft: demo.draft,
        picoSummary: demo.picoSummary,
        findings: demo.findings,
        qualityScore: demo.qualityScore,
        iterations: demo.iterations,
        lifecycle: deriveInitialLifecycle({
          qualityScore: demo.qualityScore,
          criticalFindingCount: countCriticalFindings(demo.findings),
        }),
        studyType: demo.studyType,
        methodology: demo.methodology,
        orchestration: { engine: "langgraph", modelTier: "reasoning" },
      }
      onEvent({ type: "complete", output })
      return
    }

    // Live path — delegate to the existing graph (one-shot), surface phases.
    // The graph is resolved lazily here, so it is never imported or constructed
    // on the demo path above. A throw propagates to processStream's boundary.
    emitPhase(onEvent, "planning")
    const graph = await this.resolveGraph()
    const result = await graph.process({ draft: input.query, threadId: input.threadId })
    emitPhase(onEvent, "complete")
    const qualityScore =
      typeof result.qualityScore === "number" ? result.qualityScore : 0
    const findings = result.audit_notes ?? []
    const output: ProtocolProcessOutput = {
      draft: result.draft_content ?? "",
      picoSummary: picoToSummary(result.pico),
      findings,
      qualityScore,
      iterations: typeof result.iterations === "number" ? result.iterations : 1,
      lifecycle: deriveInitialLifecycle({
        qualityScore,
        criticalFindingCount: countCriticalFindings(findings),
      }),
      studyType: result.studyType,
      methodology: result.methodology,
      orchestration: { engine: "langgraph", modelTier: "reasoning" },
    }
    onEvent({ type: "complete", output })
  }
}
