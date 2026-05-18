export type PersistedSignalCitationSourceType = "faers_case" | "import_batch" | "detection_rule" | "literature"

export interface PersistedSignalCitation {
  id: string
  sourceType: PersistedSignalCitationSourceType
  label: string
}

export interface PersistedSignalAssessment {
  text: string
  citations: PersistedSignalCitation[]
}

export interface PersistedSignalBranchArtifactRow {
  label: string
  value: string
}

export interface PersistedSignalBranchArtifact {
  id: string
  label: string
  title: string
  summary: string
  provenance?: string
  reviewerDecision?: "accepted" | "rejected" | "needs_review"
  rows: PersistedSignalBranchArtifactRow[]
  generatedAt: string
}

interface SafetySignalNotesEnvelope {
  schema: "helix-safety-signal-notes/v1"
  summary?: string
  acceptedAssessment?: PersistedSignalAssessment
  branchArtifacts?: PersistedSignalBranchArtifact[]
}

export interface ParsedSafetySignalNotes {
  summary?: string
  acceptedAssessment?: PersistedSignalAssessment
  branchArtifacts?: PersistedSignalBranchArtifact[]
}

function isPersistedSignalAssessment(value: unknown): value is PersistedSignalAssessment {
  if (!value || typeof value !== "object") {
    return false
  }

  const candidate = value as { text?: unknown; citations?: unknown }
  return typeof candidate.text === "string" && Array.isArray(candidate.citations)
}

function isPersistedSignalBranchArtifact(value: unknown): value is PersistedSignalBranchArtifact {
  if (!value || typeof value !== "object") {
    return false
  }

  const candidate = value as {
    id?: unknown
    label?: unknown
    title?: unknown
    summary?: unknown
    provenance?: unknown
    reviewerDecision?: unknown
    rows?: unknown
    generatedAt?: unknown
  }

  return (
    typeof candidate.id === "string" &&
    typeof candidate.label === "string" &&
    typeof candidate.title === "string" &&
    typeof candidate.summary === "string" &&
    (candidate.provenance === undefined || typeof candidate.provenance === "string") &&
    (candidate.reviewerDecision === undefined || ["accepted", "rejected", "needs_review"].includes(String(candidate.reviewerDecision))) &&
    typeof candidate.generatedAt === "string" &&
    Array.isArray(candidate.rows) &&
    candidate.rows.every(
      (row) =>
        row &&
        typeof row === "object" &&
        typeof (row as { label?: unknown }).label === "string" &&
        typeof (row as { value?: unknown }).value === "string",
    )
  )
}

export function parseSafetySignalNotes(notes?: string | null): ParsedSafetySignalNotes {
  const trimmed = notes?.trim()
  if (!trimmed) {
    return {}
  }

  try {
    const parsed = JSON.parse(trimmed) as Partial<SafetySignalNotesEnvelope>
    if (parsed.schema !== "helix-safety-signal-notes/v1") {
      return { summary: trimmed }
    }

    return {
      summary: typeof parsed.summary === "string" ? parsed.summary : undefined,
      acceptedAssessment: isPersistedSignalAssessment(parsed.acceptedAssessment)
        ? parsed.acceptedAssessment
        : undefined,
      branchArtifacts: Array.isArray(parsed.branchArtifacts)
        ? parsed.branchArtifacts.filter(isPersistedSignalBranchArtifact)
        : undefined,
    }
  } catch {
    return { summary: trimmed }
  }
}

export function buildSafetySignalNotesEnvelope(input: {
  existingNotes?: string | null
  acceptedAssessment?: PersistedSignalAssessment
  branchArtifact?: PersistedSignalBranchArtifact
}): string {
  const parsed = parseSafetySignalNotes(input.existingNotes)
  const branchArtifacts = input.branchArtifact
    ? [
        ...(parsed.branchArtifacts ?? []).filter((artifact) => artifact.id !== input.branchArtifact?.id),
        input.branchArtifact,
      ]
    : parsed.branchArtifacts
  const envelope: SafetySignalNotesEnvelope = {
    schema: "helix-safety-signal-notes/v1",
    summary: parsed.summary,
    acceptedAssessment: input.acceptedAssessment ?? parsed.acceptedAssessment,
    branchArtifacts,
  }

  return JSON.stringify(envelope)
}