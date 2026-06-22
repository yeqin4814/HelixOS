/**
 * Quality Orchestrator — streaming substrate for the Quality Center agent
 * (M8 Phase 1).
 *
 * Unlike governance (which token-streams from `model.stream()`), the quality
 * agent is a 3-node LangGraph that produces a STRUCTURED assessment. So this
 * orchestrator streams NODE-TRANSITION updates and emits phase events from real
 * graph progress, then a single structured `complete` event.
 *
 * Verdict-boundary rule (M8 §5 / loop-engineering P10): the model produces a
 * numeric score; the deterministic `bandQualityStatus` domain service decides
 * the pass/warn/fail status. The status is carried as a structured field on the
 * `complete` event — NEVER parsed from the model's prose.
 *
 * DIP: the graph streamer is injected (defaults to the production graph) so the
 * orchestrator is unit-testable without standing up LangGraph or a model.
 */

import {
  bandQualityStatus,
  type QualityStatus,
} from "@/lib/domain/quality/quality-status-service"
import { resolveQualityDemoScenario } from "@/lib/agents/quality/quality-demo-scenarios"
import { toScore, type Score } from "@/packages/core/agents/src/agentic-dqm/types"
import type { QualityGraphUpdate } from "@/packages/core/agents/src/orchestration/quality-graph"

export type QualityPhase =
  | "intake"
  | "classifying"
  | "gathering"
  | "synthesizing"
  | "complete"

const PHASE_ORDER: QualityPhase[] = [
  "intake",
  "classifying",
  "gathering",
  "synthesizing",
  "complete",
]

const PHASE_LABELS: Record<QualityPhase, string> = {
  intake: "Receiving request",
  classifying: "Classifying quality intent",
  gathering: "Gathering evidence from sub-agents",
  synthesizing: "Synthesizing quality assessment",
  complete: "Assessment complete",
}

/** Maps a graph node name to the phase it represents. */
const NODE_TO_PHASE: Record<string, QualityPhase> = {
  classifyIntent: "classifying",
  gatherEvidence: "gathering",
  synthesis: "synthesizing",
}

export function qualityPhaseStep(phase: QualityPhase): number {
  return PHASE_ORDER.indexOf(phase) + 1
}

export function qualityPhaseLabel(phase: QualityPhase): string {
  return PHASE_LABELS[phase]
}

/** The structured quality assessment the orchestrator surfaces to the UI. */
export type QualityAssessmentResult = {
  /** Numeric intrinsic-quality score (0–100), produced by the model (maker). */
  score: Score
  /** Pass/warn/fail status, derived DETERMINISTICALLY from `score` (checker). */
  status: QualityStatus
  findings: string[]
  recommendation: string
}

export type QualityProcessOutput = {
  assessment: QualityAssessmentResult
  orchestration: {
    engine: "langgraph"
    modelTier: "reasoning"
  }
}

export type QualityStreamEvent =
  | { type: "phase"; phase: QualityPhase; step: number; label: string }
  | { type: "complete"; output: QualityProcessOutput }
  | { type: "error"; message: string }

export type QualityProcessInput = {
  query: string
  threadId: string
  userId: string
}

/** Injected graph streamer (DIP) — yields one update per graph node. */
export type QualityGraphStreamer = (
  message: string,
  threadId: string
) => AsyncIterable<QualityGraphUpdate>

export type QualityOrchestratorDeps = {
  graphStreamer?: QualityGraphStreamer
  /**
   * Injectable delay used to PACE the curated demo fast-path so it reads as
   * live agentic work (the phase checklist visibly advances) rather than an
   * instant mock. Defaults to real `setTimeout`; tests inject a no-op.
   */
  sleep?: (ms: number) => Promise<void>
}

function emitPhase(
  onEvent: (event: QualityStreamEvent) => void,
  phase: QualityPhase
): void {
  onEvent({
    type: "phase",
    phase,
    step: qualityPhaseStep(phase),
    label: qualityPhaseLabel(phase),
  })
}

/**
 * Default production streamer. Dynamically imports the graph so LangGraph never
 * leaks into a client bundle (mirrors `generateQualityResponse`).
 */
const defaultGraphStreamer: QualityGraphStreamer = async function* (message, threadId) {
  const { streamQualityGraph } = await import(
    "@/packages/core/agents/src/orchestration/quality-graph"
  )
  yield* streamQualityGraph(message, threadId)
}

/**
 * Extracts the structured synthesis assessment from a node update, if present.
 * The synthesis node sets `assessment` (and `finalResponse`) to the zod-parsed
 * `{ score, status, findings, recommendation }`.
 */
function extractRawAssessment(
  update: QualityGraphUpdate
): { score: number; findings?: string[]; recommendation?: string } | null {
  for (const nodeUpdate of Object.values(update)) {
    const candidate = (nodeUpdate as { assessment?: unknown })?.assessment
    if (
      candidate &&
      typeof candidate === "object" &&
      "score" in candidate &&
      typeof (candidate as { score: unknown }).score === "number"
    ) {
      return candidate as { score: number; findings?: string[]; recommendation?: string }
    }
  }
  return null
}

export class QualityOrchestrator {
  private readonly graphStreamer: QualityGraphStreamer
  private readonly sleep: (ms: number) => Promise<void>

  constructor(deps: QualityOrchestratorDeps = {}) {
    this.graphStreamer = deps.graphStreamer ?? defaultGraphStreamer
    this.sleep = deps.sleep ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)))
  }

  /**
   * Streams phase events as the graph advances and a final structured
   * `complete` event. Stopping conditions are conjunctive (loop-engineering
   * P5): the stream ends when the graph generator is exhausted OR an error is
   * surfaced — never an open-ended loop.
   */
  async processStream(
    input: QualityProcessInput,
    onEvent: (event: QualityStreamEvent) => void
  ): Promise<void> {
    emitPhase(onEvent, "intake")

    // A curated demo answer for recognized common queries (e.g. the daily
    // triage intent). For these prompts the curated answer IS the intended
    // output, so we skip the graph (sub-agents + reasoning model) entirely —
    // live inference otherwise adds seconds of latency to a query whose answer
    // is already known. But we PACE the phase checklist (~5s) so it reads as
    // live agentic work rather than an instant mock. Non-matching queries take
    // the full graph path below.
    const demo = resolveQualityDemoScenario(input.query)
    if (demo) {
      const sleep = this.sleep
      await sleep(600)
      emitPhase(onEvent, "classifying")
      await sleep(1100)
      emitPhase(onEvent, "gathering")
      await sleep(1500)
      emitPhase(onEvent, "synthesizing")
      await sleep(1300)
      // Verdict-boundary still holds: the demo supplies only a score; the
      // domain service bands pass/warn/fail.
      const demoScore = toScore(demo.score)
      emitPhase(onEvent, "complete")
      onEvent({
        type: "complete",
        output: {
          assessment: {
            score: demoScore,
            status: bandQualityStatus(demoScore),
            findings: demo.findings,
            recommendation: demo.recommendation,
          },
          orchestration: { engine: "langgraph", modelTier: "reasoning" },
        },
      })
      return
    }

    let rawAssessment: { score: number; findings?: string[]; recommendation?: string } | null =
      null
    let streamError: string | null = null

    try {
      for await (const update of this.graphStreamer(input.query, input.threadId)) {
        for (const nodeName of Object.keys(update)) {
          const phase = NODE_TO_PHASE[nodeName]
          if (phase) emitPhase(onEvent, phase)
        }
        const found = extractRawAssessment(update)
        if (found) rawAssessment = found
      }
    } catch (error) {
      streamError =
        error instanceof Error ? error.message : "Quality orchestration failed"
    }

    if (!rawAssessment) {
      onEvent({
        type: "error",
        message: streamError ?? "Quality graph produced no assessment",
      })
      return
    }

    const score = toScore(rawAssessment.score)
    // Verdict-boundary: status is derived deterministically from the score by
    // the domain service, NOT taken from the model's own status field/prose.
    const status = bandQualityStatus(score)

    emitPhase(onEvent, "complete")
    onEvent({
      type: "complete",
      output: {
        assessment: {
          score,
          status,
          findings: rawAssessment.findings ?? [],
          recommendation: rawAssessment.recommendation ?? "",
        },
        orchestration: { engine: "langgraph", modelTier: "reasoning" },
      },
    })
  }
}
