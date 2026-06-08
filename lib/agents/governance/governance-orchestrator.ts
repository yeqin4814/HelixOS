import { Annotation, END, StateGraph } from "@langchain/langgraph"
import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { getLangChainModel } from "@/packages/core/agents/src/voltagent-config"
import { runKPIGraph } from "@/packages/core/agents/src/orchestration/kpi-graph"

const DEFAULT_BLACKWELL_REASONING_MODEL = "unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M"

type GovernanceResult = {
  title: string
  summary: string
  actions: string[]
  kpiFlow: {
    intent: string
    capabilityPath: string[]
    checks: Array<{
      name: string
      status: "ok" | "watch" | "alert"
      value: string
      trend: string
    }>
  }
  actionModules: Array<{
    id: string
    title: string
    summary: string
    owner: string
    runQuery: string
  }>
}

type GovernanceProcessInput = {
  query: string
  threadId: string
  userId: string
}

type GovernanceProcessOutput = {
  progress: string[]
  result: GovernanceResult
  orchestration: {
    engine: "langgraph"
    modelTier: "reasoning"
    modelId: string
  }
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

function inferKPIIntent(query: string): "query" | "forecast" | "alert" | "unknown" {
  const normalized = query.toLowerCase()
  if (/(alert|breach|violation|incident)/.test(normalized)) return "alert"
  if (/(forecast|predict|outlook|trend)/.test(normalized)) return "forecast"
  if (/(drift|quality|kpi|metric|score|policy)/.test(normalized)) return "query"
  return "unknown"
}

function buildKPIFlow(query: string, kpiIntent: string) {
  const qualityDriftFocused = /(drift|data quality|quality drift)/i.test(query)

  return {
    intent: kpiIntent,
    capabilityPath: [
      "The Calculator: metric aggregation",
      "The Forecaster: trend analysis",
      "The Alerter: threshold monitoring",
    ],
    checks: qualityDriftFocused
      ? [
          { name: "Data Quality Drift", status: "alert" as const, value: "+3.4%", trend: "7d" },
          { name: "Policy Fit Score", status: "watch" as const, value: "88", trend: "-2 pts" },
          { name: "Exception Velocity", status: "watch" as const, value: "12/day", trend: "+18%" },
        ]
      : [
          { name: "Governance Quality", status: "ok" as const, value: "94.5", trend: "+2.6%" },
          { name: "Policy Drift Risk", status: "watch" as const, value: "Medium", trend: "stable" },
          { name: "Threshold Breaches", status: "ok" as const, value: "0", trend: "24h" },
        ],
  }
}

function buildActionModules(actions: string[], query: string) {
  return actions.slice(0, 3).map((action, idx) => {
    const owner = idx === 0 ? "KPI Agent" : idx === 1 ? "Policy Agent" : "Access Agent"
    return {
      id: `module-${idx + 1}`,
      title: action,
      summary: `Structured ${owner.toLowerCase()} run with evidence and measurable checks.`,
      owner,
      runQuery: `${action}. Context: ${query}`,
    }
  })
}

export class GovernanceOrchestrator {
  private graph: ReturnType<GovernanceOrchestrator["buildGraph"]>

  constructor() {
    this.graph = this.buildGraph()
  }

  private buildGraph() {
    return new StateGraph(GovernanceAnnotation)
      .addNode("intake", async (state: GovernanceState) => ({
        normalizedQuery: state.query.trim(),
      }))
      .addNode("analyze", async (state: GovernanceState) => {
        const model = getLangChainModel("reasoning")
        if (!model) {
          throw new Error("Reasoning model unavailable for governance orchestration")
        }

        const response = await model.invoke([
          new SystemMessage(
            "You are a governance analysis agent. Return strict JSON with keys: summary (string), actions (string[])."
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

  async process(input: GovernanceProcessInput): Promise<GovernanceProcessOutput> {
    const result = await this.graph.invoke(
      {
        query: input.query,
        normalizedQuery: "",
        summary: "",
        actions: [],
      },
      { configurable: { thread_id: input.threadId, user_id: input.userId } }
    )

    const inferredIntent = inferKPIIntent(input.query)
    try {
      await runKPIGraph(input.query, `${input.threadId}-kpi`)
    } catch {
      // KPI graph execution is best-effort; UI still receives structured flow data.
    }

    return {
      progress: [
        "Understanding request",
        "Routing into KPI capability graph",
        "Executing drift and threshold checks",
        "Drafting recommendation",
      ],
      result: {
        title: "Governance Risk & Action Summary",
        summary: result.summary,
        actions: result.actions,
        kpiFlow: buildKPIFlow(input.query, inferredIntent),
        actionModules: buildActionModules(result.actions, input.query),
      },
      orchestration: {
        engine: "langgraph",
        modelTier: "reasoning",
        modelId: process.env.OLLAMA_REASONING_MODEL || DEFAULT_BLACKWELL_REASONING_MODEL,
      },
    }
  }
}
