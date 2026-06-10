import { Annotation, END, StateGraph } from "@langchain/langgraph"
import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { getLangChainModel } from "@/packages/core/agents/src/voltagent-config"
import { runKPIGraph } from "@/packages/core/agents/src/orchestration/kpi-graph"
import {
  GOVERNANCE_PROGRESS_LABELS,
  buildActionModules,
  buildKPIFlow,
  inferKPIIntent,
  phaseLabel,
  phaseStep,
  type ActionModule,
  type GovernancePhase,
  type KPIFlow,
} from "./governance-view-model"
import { judgeGovernanceResult } from "./governance-judge"

const DEFAULT_BLACKWELL_REASONING_MODEL = "unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M"

export type GovernanceToolCall = {
  name: string
  status: "ok" | "error" | "skipped"
  detail?: string
  latencyMs?: number
}

export type GovernanceResult = {
  title: string
  summary: string
  actions: string[]
  kpiFlow: KPIFlow
  actionModules: ActionModule[]
  toolCalls: GovernanceToolCall[]
}

export type GovernanceProcessInput = {
  query: string
  threadId: string
  userId: string
}

export type GovernanceProcessOutput = {
  progress: string[]
  result: GovernanceResult
  orchestration: {
    engine: "langgraph"
    modelTier: "reasoning"
    modelId: string
  }
}

export type GovernanceStreamEvent =
  | { type: "phase"; phase: GovernancePhase; step: number; label: string }
  | { type: "delta"; text: string }
  | { type: "tool-call"; toolCall: GovernanceToolCall }
  | { type: "complete"; output: GovernanceProcessOutput }
  | { type: "error"; message: string }

/**
 * Collaborators injected for testability (DIP). Defaults wire the production
 * factories so callers can `new GovernanceOrchestrator()` with no args.
 */
export type GovernanceModelFactory = typeof getLangChainModel
export type GovernanceKPIRunner = typeof runKPIGraph

export type GovernanceOrchestratorDeps = {
  modelFactory?: GovernanceModelFactory
  kpiRunner?: GovernanceKPIRunner
}

const GovernanceAnnotation = Annotation.Root({
  query: Annotation<string>(),
  normalizedQuery: Annotation<string>({
    reducer: (_a, b) => b,
    default: () => "",
  }),
  summary: Annotation<string>({
    reducer: (_a, b) => b,
    default: () => "",
  }),
  actions: Annotation<string[]>({
    reducer: (_a, b) => b,
    default: () => [],
  }),
})

type GovernanceState = typeof GovernanceAnnotation.State

function safeParseResponse(content: unknown): { summary: string; actions: string[] } {
  const fallback = {
    summary: "Policy drift indicates concentrated risk in exception-heavy decisions.",
    actions: [
      "Escalate top exception cluster to policy owner.",
      "Tighten supporting evidence requirements for high-impact approvals.",
      "Run weekly governance drift review until variance decreases.",
    ],
  }

  const raw = typeof content === "string" ? content : Array.isArray(content) ? content.map((part) => {
    if (typeof part === "string") return part
    if (part && typeof part === "object" && "text" in part) return String((part as { text?: unknown }).text ?? "")
    return ""
  }).join("\n") : ""

  if (!raw.trim()) return fallback

  try {
    const parsed = JSON.parse(raw)
    const summary = typeof parsed.summary === "string" ? parsed.summary : fallback.summary
    const actions = Array.isArray(parsed.actions)
      ? parsed.actions.filter((action: unknown) => typeof action === "string")
      : fallback.actions
    return {
      summary,
      actions: actions.length > 0 ? actions : fallback.actions,
    }
  } catch {
    return fallback
  }
}

type KPIOutcome =
  | { ok: true; latencyMs: number }
  | { ok: false; latencyMs: number; detail: string }

function kpiToolCall(outcome: KPIOutcome, inferredIntent: string): GovernanceToolCall {
  return outcome.ok
    ? {
        name: "kpi-graph",
        status: "ok",
        detail: `Routed as intent="${inferredIntent}"`,
        latencyMs: outcome.latencyMs,
      }
    : {
        name: "kpi-graph",
        status: "error",
        detail: outcome.detail,
        latencyMs: outcome.latencyMs,
      }
}

const ANALYZE_TOOL_CALL: GovernanceToolCall = {
  name: "reasoning-model:analyze",
  status: "ok",
  detail: "Synthesised governance summary + recommended actions",
}

/**
 * Single source of truth for the GovernanceProcessOutput shape. Both
 * `process()` and `processStream()` flow through this so the wire contract
 * cannot drift between non-streaming and streaming callers (SRP).
 */
function assembleResult(
  query: string,
  parsed: { summary: string; actions: string[] },
  inferredIntent: string,
  kpiOutcome: KPIOutcome
): GovernanceProcessOutput {
  return {
    progress: [...GOVERNANCE_PROGRESS_LABELS],
    result: {
      title: "Governance Risk & Action Summary",
      summary: parsed.summary,
      actions: parsed.actions,
      kpiFlow: buildKPIFlow(query, inferredIntent),
      actionModules: buildActionModules(parsed.actions, query),
      toolCalls: [ANALYZE_TOOL_CALL, kpiToolCall(kpiOutcome, inferredIntent)],
    },
    orchestration: {
      engine: "langgraph",
      modelTier: "reasoning",
      modelId: process.env.OLLAMA_REASONING_MODEL || DEFAULT_BLACKWELL_REASONING_MODEL,
    },
  }
}

function emitPhase(
  onEvent: (event: GovernanceStreamEvent) => void,
  phase: GovernancePhase
): void {
  onEvent({ type: "phase", phase, step: phaseStep(phase), label: phaseLabel(phase) })
}

function extractTextFromChunk(content: unknown): string {
  if (typeof content === "string") return content
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part
        if (part && typeof part === "object" && "text" in part) {
          return String((part as { text?: unknown }).text ?? "")
        }
        return ""
      })
      .join("")
  }
  return ""
}

export class GovernanceOrchestrator {
  private graph: ReturnType<GovernanceOrchestrator["buildGraph"]>
  private modelFactory: GovernanceModelFactory
  private kpiRunner: GovernanceKPIRunner

  constructor(deps: GovernanceOrchestratorDeps = {}) {
    this.modelFactory = deps.modelFactory ?? getLangChainModel
    this.kpiRunner = deps.kpiRunner ?? runKPIGraph
    this.graph = this.buildGraph()
  }

  private buildGraph() {
    return new StateGraph(GovernanceAnnotation)
      .addNode("intake", async (state: GovernanceState) => ({
        normalizedQuery: state.query.trim(),
      }))
      .addNode("analyze", async (state: GovernanceState) => {
        const model = this.modelFactory("reasoning")
        if (!model) {
          throw new Error("Reasoning model unavailable for governance orchestration")
        }

        const response = await model.invoke([
          new SystemMessage(
            "You are a governance analysis agent. Return strict JSON with keys: summary (string), actions (string[]). Keep summary under 240 chars and actions to 3 items max."
          ),
          new HumanMessage(
            `Analyze this governance request and provide concise recommendations:\n${state.normalizedQuery}`
          ),
        ])

        const parsed = safeParseResponse(response.content)
        return {
          summary: parsed.summary,
          actions: parsed.actions,
        }
      })
      .addEdge("__start__", "intake")
      .addEdge("intake", "analyze")
      .addEdge("analyze", END)
      .compile()
  }

  private runKPIBestEffort(query: string, threadId: string): Promise<KPIOutcome> {
    const kpiStart = Date.now()
    return this.kpiRunner(query, `${threadId}-kpi`)
      .then<KPIOutcome>(() => ({ ok: true, latencyMs: Date.now() - kpiStart }))
      .catch<KPIOutcome>((error: unknown) => ({
        ok: false,
        latencyMs: Date.now() - kpiStart,
        detail: error instanceof Error ? error.message : "best-effort KPI graph run failed",
      }))
  }

  async process(input: GovernanceProcessInput): Promise<GovernanceProcessOutput> {
    const inferredIntent = inferKPIIntent(input.query)

    // Run analysis and KPI graph in parallel — they don't depend on each other.
    // KPI graph is best-effort telemetry only; failures are surfaced via toolCalls.
    const [result, kpiOutcome] = await Promise.all([
      this.graph.invoke(
        {
          query: input.query,
          normalizedQuery: "",
          summary: "",
          actions: [],
        },
        { configurable: { thread_id: input.threadId, user_id: input.userId } }
      ),
      this.runKPIBestEffort(input.query, input.threadId),
    ])

    const assembled = assembleResult(
      input.query,
      { summary: result.summary, actions: result.actions },
      inferredIntent,
      kpiOutcome
    )

    // Maker/checker boundary: grade the assembled result in a FRESH model
    // invocation. The judge cannot tack onto the maker's conversation.
    const judged = await judgeGovernanceResult(input.query, assembled.result)
    return { ...assembled, result: judged.result }
  }

  /**
   * Streaming variant: emits phase, delta (token), tool-call, and complete
   * events so the UI can show live token-by-token output while the backend
   * works. KPI graph runs in parallel; tool-call events fire when it settles.
   *
   * Wire contract: `phase` events carry an authoritative `label` so the UI
   * does not duplicate the progress-step list (OCP — add a new phase here
   * and the UI picks it up without code changes).
   */
  async processStream(
    input: GovernanceProcessInput,
    onEvent: (event: GovernanceStreamEvent) => void
  ): Promise<void> {
    const inferredIntent = inferKPIIntent(input.query)
    const normalizedQuery = input.query.trim()

    emitPhase(onEvent, "intake")

    // Fire KPI graph in parallel; it does not block streaming output.
    const kpiPromise = this.runKPIBestEffort(input.query, input.threadId)

    const model = this.modelFactory("reasoning")
    if (!model) {
      onEvent({ type: "error", message: "Reasoning model unavailable for governance orchestration" })
      return
    }

    emitPhase(onEvent, "analyzing")

    let raw = ""
    try {
      const stream = await model.stream([
        new SystemMessage(
          "You are a governance analysis agent. Return strict JSON with keys: summary (string), actions (string[]). Keep summary under 240 chars and actions to 3 items max."
        ),
        new HumanMessage(
          `Analyze this governance request and provide concise recommendations:\n${normalizedQuery}`
        ),
      ])

      for await (const chunk of stream) {
        const piece = extractTextFromChunk(chunk.content)
        if (piece) {
          raw += piece
          onEvent({ type: "delta", text: piece })
        }
      }
    } catch (error) {
      onEvent({
        type: "error",
        message: error instanceof Error ? error.message : "Streaming analyze step failed",
      })
      return
    }

    emitPhase(onEvent, "synthesizing")

    const parsed = safeParseResponse(raw)

    onEvent({ type: "tool-call", toolCall: ANALYZE_TOOL_CALL })

    const kpiOutcome = await kpiPromise
    onEvent({ type: "tool-call", toolCall: kpiToolCall(kpiOutcome, inferredIntent) })

    const assembled = assembleResult(input.query, parsed, inferredIntent, kpiOutcome)

    // Decouple judge from the user-perceived `complete` event so the answer
    // renders immediately. The verdict still runs in a FRESH model invocation
    // (maker/checker boundary preserved), but lands as a follow-up tool-call
    // event a moment later. UI appends it to the timeline naturally.
    emitPhase(onEvent, "complete")
    onEvent({ type: "complete", output: assembled })

    try {
      const judged = await judgeGovernanceResult(input.query, assembled.result)
      onEvent({
        type: "tool-call",
        toolCall: judged.result.toolCalls[judged.result.toolCalls.length - 1],
      })
    } catch (error) {
      // Judge failure is non-fatal — the maker result already shipped.
      // Surface as a skipped tool-call so the timeline shows we tried.
      onEvent({
        type: "tool-call",
        toolCall: {
          name: "llm-judge:governance",
          status: "skipped",
          detail: error instanceof Error ? `judge skipped: ${error.message}` : "judge skipped",
        },
      })
    }
  }
}
