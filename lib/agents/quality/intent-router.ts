import { z } from "zod"
import { HumanMessage } from "@langchain/core/messages"
import { getLangChainModel, logger } from "@/packages/core/agents/src/voltagent-config"
import { invokeStructuredModel } from "@/packages/core/agents/src/orchestration/inference-utils"

/**
 * Quality Center intent router (M8 Phase 4).
 *
 * The launcher textarea is the entry point. This router classifies free-form
 * text into one of the Quality launcher's tool ids so the UI can suggest the
 * most relevant workspace, or route reasoning queries to the streaming
 * Quality Agent.
 *
 * Loop engineering: tool ids are the closed set of choices. The model cannot
 * invent a tool that does not exist. Fallback is `agent`, which sends the
 * query through the streaming Quality Agent — the safe default for ambiguous
 * or reasoning queries. Mirrors the command-center intent router.
 */

export const QUALITY_TOOL_IDS = [
  "overview",
  "fit-assessment",
  "fit-library",
  "lineage",
  "monitoring",
  "management",
  "agent",
] as const

export type QualityIntentToolId = (typeof QUALITY_TOOL_IDS)[number]

export const qualityIntentRouteSchema = z.object({
  tool: z.enum(QUALITY_TOOL_IDS),
  confidence: z.number().min(0).max(1),
  rationale: z.string().max(280),
})

export type QualityIntentRoute = z.infer<typeof qualityIntentRouteSchema>

const TOOL_DESCRIPTIONS: Record<QualityIntentToolId, string> = {
  overview: "Portfolio scorecard — trust index, incidents, model trust & safety.",
  "fit-assessment": "Evaluate a dataset's fit-for-purpose for a specific use case.",
  "fit-library": "Browse saved fit profiles and prior fit decisions.",
  lineage: "Data provenance, traceability, and audit trail.",
  monitoring: "Continuous quality rules, thresholds, and monitoring config.",
  management: "Remediation workflows, configuration, and settings.",
  agent: "Streaming Quality Agent — measures a dataset, assesses fit, or plans remediation from a free-form query.",
}

function buildPrompt(query: string): string {
  const tools = QUALITY_TOOL_IDS.map((id) => `- ${id}: ${TOOL_DESCRIPTIONS[id]}`).join("\n")
  return `You are the Quality Center intent router. Pick the single best tool for the user's query.

Available tools:
${tools}

Rules:
- If the user is asking to measure, assess fit, or plan remediation — anything that needs reasoning or analysis — pick "agent".
- If the user is asking to see / open / navigate to a specific surface (scorecard, fit library, lineage, rules, settings), pick the matching tool.
- Always pick exactly one tool from the list. Do not invent new tool ids.
- "confidence" reflects how clear-cut the match is (1.0 = obvious, 0.4 = could be several).

User query:
${query}`
}

const FALLBACK: QualityIntentRoute = {
  tool: "agent",
  confidence: 0.4,
  rationale: "router unavailable; defaulting to streaming Quality Agent",
}

export interface RouteQualityIntentInput {
  query: string
  /** Defaults to 'fast' — routing is a < 50-token decision. */
  tier?: "fast" | "reasoning"
  timeoutMs?: number
}

export async function routeQualityIntent(
  input: RouteQualityIntentInput
): Promise<QualityIntentRoute> {
  const trimmed = input.query.trim()
  if (trimmed.length === 0) return FALLBACK

  const model = getLangChainModel(input.tier ?? "fast")
  if (!model) {
    logger.warn("[quality-intent-router] no model available; returning fallback")
    return FALLBACK
  }

  const { result, errors } = await invokeStructuredModel(
    model,
    [new HumanMessage(buildPrompt(trimmed))],
    qualityIntentRouteSchema,
    {
      component: "QualityIntentRouter",
      systemMessage:
        "You are an impartial intent router. Pick exactly one tool id from the allowed enum.",
      fallbackValue: FALLBACK,
      timeoutMs: input.timeoutMs ?? 10_000,
      maxRetries: 1,
    }
  )

  if (errors.length > 0 && result === FALLBACK) return FALLBACK
  return result
}
