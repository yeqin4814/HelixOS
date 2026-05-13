import { type AiCitation } from "../types"
import {
  type SafetyAgentCaseEvent,
} from "../agent/SafetyAgentPanel"
import { type SafetyVisibleChatMessage } from "../agent/SafetyCommandBar"

export interface AmbientCaseEntry {
  id: string
  label: string
  prompt: string
  text: string
  citations: AiCitation[]
  processSteps: string[]
  query?: string
  filters: string[]
  stepCounts: Array<{ label: string; value: string }>
  sourceMessageIds: string[]
  parentEntryId?: string
  threadDepth?: number
  threadReplyLabel?: string
  transcriptHeaderLabel?: string
}

export function buildAmbientCaseFollowUps(query: string) {
  const normalizedQuery = query.trim() || "the current safety question"

  return [
    {
      label: "Narrow evidence",
      prompt: `Narrow ${normalizedQuery} to the strongest supporting evidence and call out remaining evidence gaps.`,
    },
    {
      label: "Compare signals",
      prompt: `Compare ${normalizedQuery} against the closest comparator signals in the portfolio and explain what changes review priority.`,
    },
    {
      label: "Draft summary",
      prompt: `Draft a reviewer-ready summary for ${normalizedQuery} with explicit provenance and next validation steps.`,
    },
  ]
}

export function buildAmbientCaseEntry(
  label: string,
  prompt: string,
  parentEntryId?: string,
): AmbientCaseEntry {
  const normalizedPrompt = prompt.trim() || "the current safety question"
  const citations: AiCitation[] = [
    {
      id: `${label}-portfolio`,
      sourceType: "import_batch",
      label: "Active safety workspace context",
    },
    {
      id: `${label}-queue`,
      sourceType: "faers_case",
      label: "Current review queue and monitored portfolio",
    },
    {
      id: `${label}-workflow`,
      sourceType: "literature",
      label: `${label} branch prompt`,
    },
  ]

  return {
    id: `${label}-${normalizedPrompt}`,
    label,
    prompt: normalizedPrompt,
    query: normalizedPrompt,
    text: `${normalizedPrompt} remains the active safety question [1]. The workspace keeps this analysis tied to the current queue and monitored portfolio so evidence review does not reset between steps [2]. This branch captures the next concrete move for reviewer validation and follow-up narrowing [3].`,
    citations,
    processSteps:
      label === "Initial synthesis"
        ? ["Read context", "Ran analysis", "Prepared follow-up prompts"]
        : ["Read context", "Reused prior transcript", "Appended branch analysis"],
    filters: ["Ambient workflow", "Portfolio context", "No signal selected"],
    stepCounts: [
      { label: "Search hits", value: "0" },
      { label: "Evidence objects", value: String(citations.length) },
    ],
    sourceMessageIds: [],
    parentEntryId,
  }
}

export function buildAmbientCaseEventEntry(
  event: SafetyAgentCaseEvent,
  parentEntryId?: string,
): AmbientCaseEntry {
  const citations =
    event.citations.length > 0
      ? event.citations
      : [
          {
            id: `${event.id}-tool`,
            sourceType: "literature" as const,
            label: "Safety agent tool output",
          },
        ]

  return {
    id: event.id,
    label: event.label,
    prompt: event.prompt,
    query: event.query ?? event.prompt,
    text: event.text,
    citations,
    processSteps: event.processSteps,
    filters: event.filters?.length ? event.filters : ["Tool output", "Active working case"],
    stepCounts: event.stepCounts?.length
      ? event.stepCounts
      : [{ label: "Evidence objects", value: String(citations.length) }],
    sourceMessageIds: [],
    parentEntryId,
  }
}

export function buildAmbientCaseChatEntry(
  message: SafetyVisibleChatMessage,
  parentEntryId?: string,
): AmbientCaseEntry {
  const label = message.role === "user" ? "Reviewer prompt" : "Agent response"
  const parsedAssistantResponse =
    message.role === "assistant" ? parseAssistantChatResponse(message.content, message.id) : null

  return {
    id: `chat-${message.role}-${message.id}`,
    label,
    prompt: message.content,
    query: parsedAssistantResponse?.query ?? message.content,
    text:
      message.role === "user"
        ? `Reviewer asked: ${message.content}`
        : parsedAssistantResponse?.text ?? message.content,
    citations: parsedAssistantResponse?.citations ?? [
      {
        id: `chat-${message.id}-message`,
        sourceType: "import_batch",
        label: "Visible Safety Agent chat transcript",
      },
      {
        id: `chat-${message.id}-context`,
        sourceType: "literature",
        label: message.role === "user" ? "Reviewer-authored follow-up" : "Assistant-authored reply",
      },
    ],
    processSteps:
      message.role === "user"
        ? ["Captured chat turn", "Queued reviewer follow-up"]
        : parsedAssistantResponse?.citations.length
          ? ["Captured chat turn", "Parsed provenance", "Appended assistant reply"]
          : ["Captured chat turn", "Appended assistant reply"],
    filters: [
      "Visible chat transcript",
      message.role === "user" ? "Role: reviewer" : "Role: assistant",
      ...(parsedAssistantResponse?.citations.length ? ["Structured provenance"] : []),
    ],
    stepCounts: [
      { label: "Transcript messages", value: "1" },
      ...(parsedAssistantResponse?.citations.length
        ? [{ label: "Evidence objects", value: String(parsedAssistantResponse.citations.length) }]
        : []),
    ],
    sourceMessageIds: [message.id],
    parentEntryId,
  }
}

export function resolveAmbientCaseParentEntryId(
  entries: AmbientCaseEntry[],
  parentMessageId?: string,
) {
  if (!parentMessageId) {
    return undefined
  }

  const parentEntry = entries.find((entry) => entry.sourceMessageIds.includes(parentMessageId))
  return parentEntry?.id
}

export function resolveAmbientCaseEventParentEntryId(entries: AmbientCaseEntry[]) {
  for (let index = entries.length - 1; index >= 0; index -= 1) {
    if (entries[index]?.label === "Agent response") {
      return entries[index].id
    }
  }

  return undefined
}

export function formatTranscriptSummaryLabel(rootCount: number, replyCount: number) {
  const rootLabel = `${rootCount} analysis block${rootCount === 1 ? "" : "s"}`
  if (replyCount <= 0) {
    return rootLabel
  }

  return `${rootLabel} · ${replyCount} repl${replyCount === 1 ? "y" : "ies"}`
}

export function parseAssistantChatResponse(
  content: string,
  messageId: string,
): { text: string; query: string; citations: AiCitation[] } | null {
  const trimmedContent = content.trim()
  if (!trimmedContent) {
    return null
  }

  const provenanceMatch = trimmedContent.match(
    /\n\s*(Sources|Evidence trace|Source objects):\s*\n([\s\S]+)$/i,
  )
  if (!provenanceMatch) {
    return null
  }

  const narrative = trimmedContent.slice(0, provenanceMatch.index).trim()
  const provenanceBlock = provenanceMatch[2].trim()
  if (!narrative || !provenanceBlock) {
    return null
  }

  const citations = provenanceBlock
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) =>
      line
        .replace(/^[-*]\s+/, "")
        .replace(/^\d+[.)]\s+/, "")
        .replace(/^\[(\d+)\]\s+/, ""),
    )
    .filter(Boolean)
    .map((line, index) => ({
      id: `chat-${messageId}-citation-${index + 1}`,
      sourceType: inferChatCitationSourceType(line),
      label: line,
    }))

  if (citations.length === 0) {
    return null
  }

  return {
    text: narrative,
    query: narrative,
    citations,
  }
}

export function inferChatCitationSourceType(label: string): AiCitation["sourceType"] {
  const normalizedLabel = label.trim().toLowerCase()

  if (
    normalizedLabel.includes("rule") ||
    normalizedLabel.includes("threshold") ||
    normalizedLabel.includes("detection")
  ) {
    return "detection_rule"
  }

  if (normalizedLabel.includes("faers") || normalizedLabel.includes("case")) {
    return "faers_case"
  }

  if (
    normalizedLabel.includes("import") ||
    normalizedLabel.includes("batch") ||
    normalizedLabel.includes("workspace")
  ) {
    return "import_batch"
  }

  return "literature"
}

export function hydrateAmbientCaseEntry(
  entry: AmbientCaseEntry,
  agentState: Record<string, unknown> | null,
): AmbientCaseEntry {
  if (!agentState) {
    return entry
  }

  const liveQuery =
    typeof agentState.query === "string" && agentState.query.trim().length > 0
      ? agentState.query.trim()
      : entry.query
  const liveInsight =
    typeof agentState.insight === "string" && agentState.insight.trim().length > 0
      ? agentState.insight.trim()
      : entry.text
  const liveFilters = Array.isArray(agentState.filters)
    ? agentState.filters.filter((value): value is string => typeof value === "string" && value.trim().length > 0)
    : entry.filters
  const liveStepCounts = Array.isArray(agentState.stepCounts)
    ? agentState.stepCounts.filter(
        (value): value is { label: string; value: string } =>
          Boolean(value) &&
          typeof value === "object" &&
          typeof (value as { label?: unknown }).label === "string" &&
          typeof (value as { value?: unknown }).value === "string",
      )
    : entry.stepCounts
  const liveProcessSteps = [
    ...(Array.isArray(agentState.completedSteps)
      ? agentState.completedSteps
          .filter((value): value is string => typeof value === "string" && value.trim().length > 0)
          .map((value) => formatWorkflowStepLabel(value))
      : []),
    ...(typeof agentState.workflowStep === "string" && agentState.workflowStep.trim().length > 0
      ? [formatWorkflowStepLabel(agentState.workflowStep)]
      : []),
    ...(typeof agentState.stepDetail === "string" && agentState.stepDetail.trim().length > 0
      ? [agentState.stepDetail.trim()]
      : []),
  ]

  return {
    ...entry,
    query: liveQuery,
    text: liveInsight,
    filters: liveFilters.length > 0 ? liveFilters : entry.filters,
    stepCounts: liveStepCounts.length > 0 ? liveStepCounts : entry.stepCounts,
    processSteps:
      liveProcessSteps.length > 0 ? Array.from(new Set(liveProcessSteps)) : entry.processSteps,
  }
}

export function formatWorkflowStepLabel(step: string) {
  return step
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/^./, (value) => value.toUpperCase())
}
