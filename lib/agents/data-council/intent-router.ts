import { z } from "zod"
import { HumanMessage } from "@langchain/core/messages"
import { getLangChainModel, logger } from "@/packages/core/agents/src/voltagent-config"
import { invokeStructuredModel } from "@/packages/core/agents/src/orchestration/inference-utils"
import type { DataCouncilFamily } from "@/lib/agents/data-council/stream-contract"
import {
  PORTFOLIO_SUB_AGENTS,
  type PortfolioToolId,
} from "@/lib/agents/data-council/portfolio-sub-agents"

/**
 * Data Strategy intent router (Stage B3).
 *
 * The launcher textarea is the entry point. This router classifies free-form
 * text into one of the Data Strategy launcher's tool ids so the UI can suggest
 * the most relevant workspace, or route reasoning queries to the streaming
 * Partnership Agent.
 *
 * Loop engineering: tool ids are the closed set of choices. The model cannot
 * invent a tool that does not exist. Fallback is `agent`, which sends the query
 * through the streaming agent — the safe default for ambiguous queries. Mirrors
 * the Quality intent router.
 *
 * `family` discriminates which orchestrator a query belongs to. Stage B ships
 * the `alliance` family; Stage C adds the `portfolio` family (duplicate-spend
 * Auditor). `agent` denotes the generic streaming default.
 */

export const DATA_COUNCIL_TOOL_IDS = [
  "board",
  "funnel",
  "value",
  "advisory",
  "portfolio",
  "ffp",
  "coverage",
  "roi",
  "strategy",
  "heatmap",
  "agent",
] as const

export type DataCouncilToolId = (typeof DATA_COUNCIL_TOOL_IDS)[number]

/**
 * Compile-time guard: every portfolio sub-agent id in the registry must appear
 * in `DATA_COUNCIL_TOOL_IDS` (the LLM-router enum, which `z.enum` needs as a
 * literal tuple). If a new sub-agent is added to the registry without adding its
 * id here, this fails to compile.
 */
type _AssertPortfolioIdsRegistered =
  PortfolioToolId extends DataCouncilToolId ? true : ["MISSING tool id in DATA_COUNCIL_TOOL_IDS"]
const _portfolioIdsRegistered: _AssertPortfolioIdsRegistered = true
void _portfolioIdsRegistered

/** Re-exported canonical family type (single source of truth in stream-contract). */
export type { DataCouncilFamily }

export const dataCouncilIntentRouteSchema = z.object({
  tool: z.enum(DATA_COUNCIL_TOOL_IDS),
  confidence: z.number().min(0).max(1),
  rationale: z.string().max(280),
})

export type DataCouncilIntentRoute = z.infer<typeof dataCouncilIntentRouteSchema> & {
  family: DataCouncilFamily
}

/** Static map from tool id to its orchestrator family (single source of truth). */
const TOOL_FAMILY: Record<DataCouncilToolId, DataCouncilFamily> = {
  board: "alliance",
  funnel: "alliance",
  value: "alliance",
  advisory: "alliance",
  agent: "agent",
  // Portfolio surfaces derive their family from the registry.
  ...(Object.fromEntries(
    PORTFOLIO_SUB_AGENTS.map((s) => [s.toolId, "portfolio" as const])
  ) as Record<PortfolioToolId, "portfolio">),
}

/** Derives the orchestrator family for a routed tool. */
export function familyForTool(tool: DataCouncilToolId): DataCouncilFamily {
  return TOOL_FAMILY[tool]
}

const ALLIANCE_TOOL_DESCRIPTIONS: Record<
  "board" | "funnel" | "value" | "advisory" | "agent",
  string
> = {
  board: "Vendor performance leaderboard, summary cards, and partnership advisory.",
  funnel: "Partnership pipeline funnel across lifecycle stages.",
  value: "Value metrics — ROI and value realization across partnerships.",
  advisory: "Readiness radar and agentic advisory actions for a selected vendor.",
  agent:
    "Streaming Partnership Agent — scores a partnership, drafts outreach, or scans leadership sentiment from a free-form query.",
}

const TOOL_DESCRIPTIONS: Record<DataCouncilToolId, string> = {
  ...ALLIANCE_TOOL_DESCRIPTIONS,
  // Portfolio descriptions derive from the registry.
  ...(Object.fromEntries(
    PORTFOLIO_SUB_AGENTS.map((s) => [s.toolId, s.description])
  ) as Record<PortfolioToolId, string>),
}

function buildPrompt(query: string): string {
  const tools = DATA_COUNCIL_TOOL_IDS.map(
    (id) => `- ${id}: ${TOOL_DESCRIPTIONS[id]}`
  ).join("\n")
  // Portfolio sub-agent rules derive from the registry; alliance/agent rules are
  // fixed copy. New portfolio sub-agents add their rule via the registry only.
  const portfolioRules = PORTFOLIO_SUB_AGENTS.map((s) => `- ${s.routerRule}`).join("\n")
  return `You are the Data Strategy intent router. Pick the single best tool for the user's query.

Available tools:
${tools}

Rules:
- If the user is asking to score, evaluate, draft outreach, or scan sentiment — anything that needs reasoning or analysis — pick "agent".
${portfolioRules}
- If the user is asking to see / open / navigate to a specific surface (leaderboard, pipeline funnel, value metrics, advisory), pick the matching tool.
- Always pick exactly one tool from the list. Do not invent new tool ids.
- "confidence" reflects how clear-cut the match is (1.0 = obvious, 0.4 = could be several).

User query:
${query}`
}

const FALLBACK: DataCouncilIntentRoute = {
  tool: "agent",
  family: "agent",
  confidence: 0.4,
  rationale: "router unavailable; defaulting to streaming Data Strategy Agent",
}

export interface RouteDataCouncilIntentInput {
  query: string
  /** Defaults to 'fast' — routing is a < 50-token decision. */
  tier?: "fast" | "reasoning"
  timeoutMs?: number
}

export async function routeDataCouncilIntent(
  input: RouteDataCouncilIntentInput
): Promise<DataCouncilIntentRoute> {
  const trimmed = input.query.trim()
  if (trimmed.length === 0) return FALLBACK

  const model = getLangChainModel(input.tier ?? "fast")
  if (!model) {
    logger.warn("[data-council-intent-router] no model available; returning fallback")
    return FALLBACK
  }

  const { result, errors } = await invokeStructuredModel(
    model,
    [new HumanMessage(buildPrompt(trimmed))],
    dataCouncilIntentRouteSchema,
    {
      component: "DataCouncilIntentRouter",
      systemMessage:
        "You are an impartial intent router. Pick exactly one tool id from the allowed enum.",
      fallbackValue: { tool: "agent", confidence: 0.4, rationale: "fallback" },
      timeoutMs: input.timeoutMs ?? 10_000,
      maxRetries: 1,
    }
  )

  if (errors.length > 0) return FALLBACK
  return { ...result, family: familyForTool(result.tool) }
}
