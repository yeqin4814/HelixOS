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
import { ProtocolOrchestrator } from "@/packages/core/agents/src/protocol-engine/orchestrator"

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

export type ProtocolStreamOrchestratorDeps = {
  graph?: ProtocolGraph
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
  private readonly graph: ProtocolGraph
  private readonly sleep: (ms: number) => Promise<void>

  constructor(deps: ProtocolStreamOrchestratorDeps = {}) {
    this.graph = deps.graph ?? (new ProtocolOrchestrator() as ProtocolGraph)
    this.sleep = deps.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)))
  }

  async processStream(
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
        studyType: demo.studyType,
        methodology: demo.methodology,
        orchestration: { engine: "langgraph", modelTier: "reasoning" },
      }
      onEvent({ type: "complete", output })
      return
    }

    // Live path — delegate to the existing graph (one-shot), surface phases.
    try {
      emitPhase(onEvent, "planning")
      const result = await this.graph.process({ draft: input.query, threadId: input.threadId })
      emitPhase(onEvent, "complete")
      const output: ProtocolProcessOutput = {
        draft: result.draft_content ?? "",
        picoSummary: picoToSummary(result.pico),
        findings: result.audit_notes ?? [],
        qualityScore: typeof result.qualityScore === "number" ? result.qualityScore : 0,
        iterations: typeof result.iterations === "number" ? result.iterations : 1,
        studyType: result.studyType,
        methodology: result.methodology,
        orchestration: { engine: "langgraph", modelTier: "reasoning" },
      }
      onEvent({ type: "complete", output })
    } catch (error) {
      onEvent({
        type: "error",
        message: error instanceof Error ? error.message : "Protocol orchestration failed",
      })
    }
  }
}
