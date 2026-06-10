import { z } from 'zod'
import { HumanMessage } from '@langchain/core/messages'
import { getLangChainModel, logger } from '@/packages/core/agents/src/voltagent-config'
import { invokeStructuredModel } from '@/packages/core/agents/src/orchestration/inference-utils'

/**
 * Command Center intent router.
 *
 * The launcher textarea is the system entry point. Until now the `+ Module`
 * dropdown was static — the user had to know which workspace they wanted.
 * This router classifies free-form text into one of the launcher's five
 * tool ids so the UI can suggest the most relevant workspace.
 *
 * Loop engineering: tool ids are the closed set of choices. The model
 * cannot invent a tool that does not exist. Fallback is `governance`,
 * which sends the query through the streaming governance agent — the
 * safe default for ambiguous queries.
 */

export const TOOL_IDS = [
  'overview',
  'mission-control',
  'requests',
  'issues',
  'scorecard',
  'governance',
] as const

export type IntentToolId = (typeof TOOL_IDS)[number]

export const intentRouteSchema = z.object({
  tool: z.enum(TOOL_IDS),
  confidence: z.number().min(0).max(1),
  rationale: z.string().max(280),
})

export type IntentRoute = z.infer<typeof intentRouteSchema>

const TOOL_DESCRIPTIONS: Record<IntentToolId, string> = {
  overview: 'Executive risk + value posture (KPIs, risk heatmap, urgent actions).',
  'mission-control': 'Live agent orchestration; intervene in running workflows.',
  requests: 'Policy and access approval queue.',
  issues: 'Exception triage and remediation backlog.',
  scorecard: 'Value realization and ROI evidence for shipped initiatives.',
  governance: 'Streaming governance agent — analyzes a free-form query and returns summary + actions.',
}

function buildPrompt(query: string): string {
  const tools = TOOL_IDS.map((id) => `- ${id}: ${TOOL_DESCRIPTIONS[id]}`).join('\n')
  return `You are the Command Center intent router. Pick the single best tool for the user's query.

Available tools:
${tools}

Rules:
- If the user is asking a question, asking for analysis, or describing a situation that needs reasoning, pick "governance".
- If the user is asking to see / open / navigate to a specific surface (queue, dashboard, scorecard), pick the matching tool.
- Always pick exactly one tool from the list. Do not invent new tool ids.
- "confidence" reflects how clear-cut the match is (1.0 = obvious, 0.4 = could be several).

User query:
${query}`
}

const FALLBACK: IntentRoute = {
  tool: 'governance',
  confidence: 0.4,
  rationale: 'router unavailable; defaulting to streaming governance agent',
}

export interface RouteIntentInput {
  query: string
  /** Defaults to 'fast' — routing is a < 50-token decision. */
  tier?: 'fast' | 'reasoning'
  timeoutMs?: number
}

export async function routeIntent(input: RouteIntentInput): Promise<IntentRoute> {
  const trimmed = input.query.trim()
  if (trimmed.length === 0) return FALLBACK

  const model = getLangChainModel(input.tier ?? 'fast')
  if (!model) {
    logger.warn('[intent-router] no model available; returning fallback')
    return FALLBACK
  }

  const { result, errors } = await invokeStructuredModel(
    model,
    [new HumanMessage(buildPrompt(trimmed))],
    intentRouteSchema,
    {
      component: 'IntentRouter',
      systemMessage: 'You are an impartial intent router. Pick exactly one tool id from the allowed enum.',
      fallbackValue: FALLBACK,
      timeoutMs: input.timeoutMs ?? 10_000,
      maxRetries: 1,
    },
  )

  // invokeStructuredModel returns fallbackValue on failure; check if we landed there.
  if (errors.length > 0 && result === FALLBACK) return FALLBACK
  return result
}
