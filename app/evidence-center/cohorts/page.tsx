"use client"

import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  Library,
  Plus,
  Search,
  Users,
  Copy,
  ExternalLink,
  CheckCircle2,
  Clock,
  Star,
  Upload,
  FileText,
  AlertTriangle,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/atomic/dialog"
import { mapBuilderFieldToDomain } from "@/lib/evidence-center/cohort-builder"
import { CohortIntentAdapter } from "@/lib/evidence-center/cohort-intent-adapter"
import { cn } from "@/lib/utils"
import { useActivityStore } from "@/lib/stores/activity-store"
import { PipelineStatusBadge, type PipelineStatus } from "@/components/atomic/pipeline-status-badge"

interface Cohort {
  id: string
  name: string
  description: string
  category: string
  patients: string
  status: "validated" | "draft" | "deprecated"
  usageCount: number
  lastUsed: string
  tags: string[]
  // NOTE: stubbed — wires to prefect_run_id + materialization_status
  // on CohortDefinitionRecord in Option B Phase 1.
  materializationStatus: PipelineStatus
  prefectRunId?: string
}

interface ProtocolUploadResult {
  id: string
  title?: string
  description?: string
  pico?: {
    population?: string
    intervention?: string
    comparator?: string
    outcome?: string
  }
  tasks?: Array<{ title?: string; description?: string }>
  extraction_method?: string
  full_source_preview?: string
  raw_preview?: string
  cohort_intent?: {
    id: string
    version: number
    updatedAt: string
    payload: {
      criteria?: Array<{
        label?: string
        class?: string
      }>
      confidence?: {
        overall?: number
        criteriaCoverage?: number
      }
      unresolvedIssues?: string[]
      provenance?: {
        sourcePreview?: string
      }
    }
  }
}

interface CodeSetRequestResponse {
  request?: {
    id: string
    status: string
  }
  message?: string
  error?: string
}

interface CodeListIngestionResponse {
  nextAction?: string
  ingestion?: {
    id: string
    status: string
    codeCount: number
  }
  preview?: string[]
  error?: string
}

interface CodeAgentSupportResponse {
  nextAction?: string
  supportRequest?: {
    id: string
    status: string
  }
  mappings?: Array<{
    term: string
    candidates: Array<{
      conceptId: string
      conceptName: string
      vocabulary?: string
      code?: string
      confidence?: number
    }>
  }>
  terminologyServer?: string
  researchBrief?: {
    mode?: string
    unresolvedTerms?: string[]
  }
  warning?: {
    code?: string
    message?: string
    unresolvedTerms?: string[]
  } | null
  error?: string
}

type MappingDecision = "approved" | "rejected"

type IntakeStage =
  | "idle"
  | "uploading"
  | "extracting"
  | "review_criteria"
  | "codelist_choice"
  | "codelist_processing"
  | "final_review"
  | "saving"
  | "review" // legacy alias retained for unused code paths
  | "awaiting_code_set_details"
  | "completed"
  | "error"

interface ExtractedCriteriaResponse {
  success: boolean
  protocolId: string
  source: "persisted_markdown" | "client_fallback"
  inclusion: Array<{ text: string; class: "inclusion" }>
  exclusion: Array<{ text: string; class: "exclusion" }>
  confidence: number
  method: "heuristic" | "hybrid" | "llm"
  agentRecommendation: string
  sourceSections: { inclusion: string | null; exclusion: string | null }
  error?: string
}

interface CohortIntentArtifact {
  id: string
  protocolId: string
  title: string
  payload: {
    summary?: string
    population?: string
    criteria?: Array<{ class?: string }>
    unresolvedIssues?: string[]
  }
  updatedAt: string
}

interface CohortDefinitionRecord {
  id: string
  stableKey?: string
  routeId?: string
  name: string
  category: string
  status: string
  summary: string
  criteriaCount: number
  tags: string[]
  updatedAt: string
}

type BuilderCriterionClass = "inclusion" | "exclusion"

interface BuilderCriterion {
  id: string
  class: BuilderCriterionClass
  field: string
  operator: string
  value: string
}

const mockCohorts: Cohort[] = [
  {
    id: "COH-T2D-001",
    name: "T2D Adult Population",
    description: "Type 2 diabetes patients >=18 years with HbA1c >=7.0% and no prior insulin use",
    category: "Diabetes",
    patients: "1.2M",
    status: "validated",
    usageCount: 47,
    lastUsed: "2 hours ago",
    tags: ["T2D", "Adult", "Treatment-naive"],
    materializationStatus: "materialized",
    prefectRunId: "stub-flow-t2d-001",
  },
  {
    id: "COH-CVD-002",
    name: "High CV Risk Population",
    description: "Patients with history of MI, stroke, or PAD within past 3 years",
    category: "Cardiovascular",
    patients: "856K",
    status: "validated",
    usageCount: 32,
    lastUsed: "1 day ago",
    tags: ["CV Risk", "Secondary Prevention"],
    materializationStatus: "running",
    prefectRunId: "stub-flow-cvd-002",
  },
  {
    id: "COH-RA-003",
    name: "RA Biologic-Naive",
    description: "Rheumatoid arthritis patients with no prior biologic DMARD exposure",
    category: "Immunology",
    patients: "234K",
    status: "validated",
    usageCount: 18,
    lastUsed: "3 days ago",
    tags: ["RA", "Biologic-naive", "DMARD"],
    materializationStatus: "stale",
    prefectRunId: "stub-flow-ra-003",
  },
  {
    id: "COH-ONC-004",
    name: "NSCLC 1L Treatment",
    description: "Advanced NSCLC patients initiating first-line systemic therapy",
    category: "Oncology",
    patients: "89K",
    status: "draft",
    usageCount: 5,
    lastUsed: "1 week ago",
    tags: ["NSCLC", "1L", "Advanced"],
    materializationStatus: "queued",
  },
  {
    id: "COH-GLP1-005",
    name: "GLP-1 Initiators",
    description: "Patients starting GLP-1 RA therapy with BMI >=30 or >=27 with comorbidity",
    category: "Obesity/Diabetes",
    patients: "567K",
    status: "validated",
    usageCount: 29,
    lastUsed: "5 hours ago",
    tags: ["GLP-1", "Obesity", "T2D"],
    materializationStatus: "failed",
    prefectRunId: "stub-flow-glp1-005",
  },
]

const statusConfig = {
  validated: { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-500/10", label: "Validated" },
  draft: { icon: Clock, color: "text-amber-600", bg: "bg-amber-500/10", label: "Draft" },
  deprecated: { icon: Clock, color: "text-muted-foreground", bg: "bg-muted", label: "Deprecated" },
}

function CohortCard({ cohort }: { cohort: Cohort }) {
  const { icon: StatusIcon, color, bg, label } = statusConfig[cohort.status]

  return (
    <Link
      href={`/evidence-center/cohorts/${cohort.id}`}
      className="group relative block rounded-lg border border-border bg-card p-5 hover:shadow-lg hover:border-primary/30 transition-all cursor-pointer"
    >
      <div className={cn("absolute top-4 right-4 inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider", bg, color)}>
        <StatusIcon className="h-3 w-3" />
        {label}
      </div>

      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Library className="h-4 w-4 text-primary" />
          </div>
          <span className="text-xs text-muted-foreground font-mono">{cohort.id}</span>
          <PipelineStatusBadge status={cohort.materializationStatus} className="ml-1" />
        </div>
        <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors">{cohort.name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{cohort.description}</p>
      </div>

      <div className="flex items-center gap-4 mb-4 text-sm">
        <div className="flex items-center gap-1 text-muted-foreground">
          <Users className="h-4 w-4" />
          <span className="font-medium text-foreground">{cohort.patients}</span>
        </div>
        <div className="flex items-center gap-1 text-muted-foreground">
          <Star className="h-4 w-4" />
          <span>{cohort.usageCount} uses</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1">
        {cohort.tags.map((tag) => (
          <span key={tag} className="inline-flex items-center px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-[10px] font-medium">
            {tag}
          </span>
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-0 flex justify-center gap-2 pb-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button size="sm" variant="secondary" className="gap-1 h-7 text-xs">
          <Copy className="h-3 w-3" /> Clone
        </Button>
        <Button size="sm" variant="default" className="gap-1 h-7 text-xs">
          <ExternalLink className="h-3 w-3" /> Use
        </Button>
      </div>
    </Link>
  )
}

export default function CohortLibraryPage() {
  const { addActivity } = useActivityStore()
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null)
  const [protocolResult, setProtocolResult] = useState<ProtocolUploadResult | null>(null)
  const [requestedCodeSet, setRequestedCodeSet] = useState(false)
  const [codeSetRequestId, setCodeSetRequestId] = useState<string | null>(null)
  const [requestingCodeSet, setRequestingCodeSet] = useState(false)
  const [uploadingCodeList, setUploadingCodeList] = useState(false)
  const [runningCodeAgent, setRunningCodeAgent] = useState(false)
  const [intakeModalOpen, setIntakeModalOpen] = useState(false)
  const [intakeStage, setIntakeStage] = useState<IntakeStage>("idle")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const codeListInputRef = useRef<HTMLInputElement>(null)
  const [codeListIngestionId, setCodeListIngestionId] = useState<string | null>(null)
  const [codeListCount, setCodeListCount] = useState<number | null>(null)
  const [codeAgentRequestId, setCodeAgentRequestId] = useState<string | null>(null)
  const [codeAgentMappings, setCodeAgentMappings] = useState<CodeAgentSupportResponse["mappings"]>([])
  const [codeAgentWarning, setCodeAgentWarning] = useState<string | null>(null)
  const [mappingDecisions, setMappingDecisions] = useState<Record<string, MappingDecision>>({})
  const [terminologyServer, setTerminologyServer] = useState<string | null>(null)
  const [persistedCohorts, setPersistedCohorts] = useState<Cohort[]>([])
  const [finalizingIntent, setFinalizingIntent] = useState(false)
  const [cleaningStaleIntakes, setCleaningStaleIntakes] = useState(false)

  // New cohort creation workflow state
  const [newCohortOpen, setNewCohortOpen] = useState(false)
  const [newCohortStep, setNewCohortStep] = useState<1 | 2 | 3>(1)
  const [newCohortName, setNewCohortName] = useState("")
  const [newCohortCategory, setNewCohortCategory] = useState("General")
  const [newCohortDescription, setNewCohortDescription] = useState("")
  const [newCohortTags, setNewCohortTags] = useState("")
  const [newCohortCriteria, setNewCohortCriteria] = useState<BuilderCriterion[]>([
    {
      id: `criterion-${Date.now()}`,
      class: "inclusion",
      field: "Diagnosis",
      operator: "contains",
      value: "",
    },
  ])
  const [manualExclusionsText, setManualExclusionsText] = useState("")
  const [creatingCohort, setCreatingCohort] = useState(false)
  const [newCohortError, setNewCohortError] = useState<string | null>(null)

  // New 5-step workflow state
  const [extractedCriteria, setExtractedCriteria] = useState<ExtractedCriteriaResponse | null>(null)
  const [extracting, setExtracting] = useState(false)
  const [editedInclusion, setEditedInclusion] = useState<string[]>([])
  const [editedExclusion, setEditedExclusion] = useState<string[]>([])
  const [pdfPage, setPdfPage] = useState<number>(1)
  const [codelistChoice, setCodelistChoice] = useState<"upload" | "agent" | null>(null)

  const allCohorts = useMemo(() => {
    const persistedIds = new Set(persistedCohorts.map((cohort) => cohort.id))
    const fallbackMocks = mockCohorts.filter((cohort) => !persistedIds.has(cohort.id))
    return [...persistedCohorts, ...fallbackMocks]
  }, [persistedCohorts])

  const categories = [...new Set(allCohorts.map((c) => c.category))]

  const filteredCohorts = allCohorts.filter((cohort) => {
    const matchesSearch =
      cohort.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cohort.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cohort.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesCategory = categoryFilter === "all" || cohort.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const intentAdapter = useMemo(() => {
    if (!protocolResult) return null
    return new CohortIntentAdapter(protocolResult)
  }, [protocolResult])

  const criteria = useMemo(() => {
    if (!intentAdapter) return { inclusion: [], exclusion: [] }
    return intentAdapter.getCanonicalCriteria()
  }, [intentAdapter])

  const codeSetMentions = useMemo(() => {
    if (!intentAdapter) return []
    return intentAdapter.getCodeSetMentions()
  }, [intentAdapter])

  const hasSupplementalCodeResolution = Boolean(codeListIngestionId || codeAgentRequestId)
  const canFinalizeIntent = intentAdapter
    ? intentAdapter.isReadyForFinalization(hasSupplementalCodeResolution)
    : hasSupplementalCodeResolution
  const hasPendingMappingReviews = Boolean(
    codeAgentRequestId &&
      (codeAgentMappings?.length ?? 0) > 0 &&
      (codeAgentMappings || []).some((entry, index) => !mappingDecisions[`${entry.term}::${index}`])
  )

  const usingRemoteDocling = protocolResult?.extraction_method === "docling_remote"

  const mapArtifactToCohort = (artifact: CohortIntentArtifact): Cohort => {
    const unresolvedIssues = artifact.payload?.unresolvedIssues || []
    const classes = (artifact.payload?.criteria || [])
      .map((criterion) => (criterion.class || "").trim())
      .filter(Boolean)

    const tagSet = new Set<string>()
    classes.forEach((value) => tagSet.add(value))
    if (artifact.payload?.population) tagSet.add(artifact.payload.population)
    if (tagSet.size === 0) tagSet.add("agentic-intake")

    return {
      id: `COH-INTENT-${artifact.protocolId.slice(0, 8).toUpperCase()}`,
      name: artifact.title || `Protocol ${artifact.protocolId.slice(0, 8)}`,
      description: artifact.payload?.summary || "Cohort intent generated from protocol intake.",
      category: artifact.payload?.population || "Protocol Intake",
      patients: "TBD",
      status: unresolvedIssues.length ? "draft" : "validated",
      usageCount: 0,
      lastUsed: new Date(artifact.updatedAt).toLocaleString(),
      tags: Array.from(tagSet).slice(0, 4),
      // NOTE: stubbed — finalize fires the flow; Phase 1 will surface the real status.
      materializationStatus: "queued",
    }
  }

  const mapDefinitionToCohort = (definition: CohortDefinitionRecord): Cohort => {
    const normalizedStatus = (definition.status || "draft").toLowerCase()
    const status: Cohort["status"] = normalizedStatus === "approved" || normalizedStatus === "validated"
      ? "validated"
      : normalizedStatus === "deprecated" || normalizedStatus === "archived"
        ? "deprecated"
        : "draft"

    return {
      id: (definition.routeId || definition.id).toUpperCase(),
      name: definition.name,
      description: definition.summary || "Draft cohort definition created in builder.",
      category: definition.category || "General",
      patients: "TBD",
      status,
      usageCount: 0,
      lastUsed: new Date(definition.updatedAt).toLocaleString(),
      tags: definition.tags?.length ? definition.tags : ["manual-builder", `${definition.criteriaCount} criteria`],
      // NOTE: stubbed — Phase 1 reads materialization_status from CohortDefinitionRecord.
      materializationStatus: "idle",
    }
  }

  async function refreshPersistedCohorts() {
    try {
      const includeDemoSeed = process.env.NEXT_PUBLIC_DEMO_MODE === "true"
      const definitionsUrl = includeDemoSeed
        ? "/api/evidence-center/cohorts/definitions?limit=30&includeDemoSeed=1"
        : "/api/evidence-center/cohorts/definitions?limit=30"

      const [intentsResponse, definitionsResponse] = await Promise.all([
        fetch("/api/evidence-center/cohorts/intents?limit=30"),
        fetch(definitionsUrl),
      ])

      const mapped: Cohort[] = []

      if (intentsResponse.ok) {
        const payload = (await intentsResponse.json()) as { data?: CohortIntentArtifact[] }
        const artifacts = Array.isArray(payload?.data) ? payload.data : []
        const finalizedArtifacts = artifacts.filter(
          (artifact: CohortIntentArtifact & { status?: string; verificationState?: string }) => {
            const status = (artifact.status || "").toLowerCase()
            const verificationState = (artifact.verificationState || "").toLowerCase()
            return status === "saved" || verificationState === "saved"
          }
        )
        mapped.push(...finalizedArtifacts.map(mapArtifactToCohort))
      }

      if (definitionsResponse.ok) {
        const payload = (await definitionsResponse.json()) as { data?: CohortDefinitionRecord[] }
        const definitions = Array.isArray(payload?.data) ? payload.data : []
        mapped.push(...definitions.map(mapDefinitionToCohort))
      }

      setPersistedCohorts(mapped)
    } catch {
      // Keep the library usable with existing static cohorts if intent listing fails.
    }
  }

  useEffect(() => {
    void refreshPersistedCohorts()
  }, [])

  const workflowSteps = useMemo(() => {
    const reachedExtract = ["extracting", "review_criteria", "codelist_choice", "codelist_processing", "final_review", "saving", "completed"].includes(intakeStage)
    const reachedReview = ["review_criteria", "codelist_choice", "codelist_processing", "final_review", "saving", "completed"].includes(intakeStage)
    const reachedCodelist = ["codelist_choice", "codelist_processing", "final_review", "saving", "completed"].includes(intakeStage)
    const reachedFinal = ["final_review", "saving", "completed"].includes(intakeStage)
    const completed = intakeStage === "completed"

    return [
      {
        key: "upload",
        label: "1. Upload Protocol",
        description: uploadedFileName ? `Selected ${uploadedFileName}` : "Select a PDF or DOCX protocol file.",
        active: intakeStage === "uploading" || reachedExtract,
        done: reachedExtract,
      },
      {
        key: "extract",
        label: "2. Extract Criteria",
        description: extractedCriteria
          ? `Found ${extractedCriteria.inclusion.length} inclusion / ${extractedCriteria.exclusion.length} exclusion (${Math.round(extractedCriteria.confidence * 100)}% conf.)`
          : intakeStage === "uploading"
            ? "Sending to Docling remote extraction..."
            : intakeStage === "extracting"
              ? "Locating inclusion / exclusion sections..."
              : "Hybrid extractor on Docling markdown.",
        active: intakeStage === "extracting" || reachedReview,
        done: reachedReview,
      },
      {
        key: "review",
        label: "3. Confirm Criteria",
        description: reachedCodelist
          ? "Criteria confirmed."
          : "Compare extracted criteria with the source PDF; edit as needed.",
        active: intakeStage === "review_criteria" || reachedCodelist,
        done: reachedCodelist,
      },
      {
        key: "codelist",
        label: "4. Codelist",
        description: codeListIngestionId
          ? `CSV uploaded (${codeListCount ?? "?"} codes).`
          : codeAgentRequestId
            ? `Agent built ${codeAgentMappings?.length ?? 0} term mappings.`
            : intakeStage === "codelist_processing"
              ? codelistChoice === "agent"
                ? "Agent searching Athena terminology..."
                : "Ingesting code list..."
              : "Upload a codelist CSV or let the agent build one from criteria.",
        active: intakeStage === "codelist_choice" || intakeStage === "codelist_processing" || reachedFinal,
        done: reachedFinal,
      },
      {
        key: "save",
        label: "5. Save to Cohort Library",
        description: completed
          ? "Saved."
          : intakeStage === "saving"
            ? "Persisting cohort definition..."
            : "Final review and save.",
        active: intakeStage === "final_review" || intakeStage === "saving" || completed,
        done: completed,
      },
    ]
  }, [intakeStage, uploadedFileName, extractedCriteria, codeListIngestionId, codeListCount, codeAgentRequestId, codeAgentMappings, codelistChoice])

  const visibleWorkflowSteps = useMemo(() => {
    const revealCountByStage: Record<IntakeStage, number> = {
      idle: 1,
      uploading: 1,
      extracting: 2,
      review_criteria: 3,
      codelist_choice: 4,
      codelist_processing: 4,
      final_review: 5,
      saving: 5,
      review: 5,
      awaiting_code_set_details: 5,
      completed: 5,
      error: extractedCriteria ? 3 : protocolResult ? 2 : uploadedFileName ? 1 : 1,
    }

    return workflowSteps.slice(0, revealCountByStage[intakeStage])
  }, [workflowSteps, intakeStage, uploadedFileName, protocolResult, extractedCriteria])

  async function handleProtocolFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    // Open modal AFTER a file is selected (file picker came first).
    setIntakeModalOpen(true)

    const isValid = /\.(pdf|docx)$/i.test(file.name)
    if (!isValid) {
      setUploadError("Please upload a PDF or DOCX protocol file.")
      setIntakeStage("error")
      return
    }

    setUploadError(null)
    setProtocolResult(null)
    setExtractedCriteria(null)
    setEditedInclusion([])
    setEditedExclusion([])
    setCodelistChoice(null)
    setRequestedCodeSet(false)
    setCodeSetRequestId(null)
    setCodeListIngestionId(null)
    setCodeListCount(null)
    setCodeAgentRequestId(null)
    setCodeAgentMappings([])
    setCodeAgentWarning(null)
    setMappingDecisions({})
    setTerminologyServer(null)
    setUploadedFileName(file.name)
    setUploading(true)
    setIntakeStage("uploading")

    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/protocol/upload", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        throw new Error(payload?.error || "Protocol upload failed.")
      }

      const payload = (await response.json()) as ProtocolUploadResult
      setProtocolResult(payload)
      addActivity({
        title: "Protocol Processed",
        description: `Extracted protocol text from ${file.name}.`,
        type: "success",
      })

      // Kick off hybrid criteria extraction immediately.
      setIntakeStage("extracting")
      setExtracting(true)
      try {
        const extractResp = await fetch("/api/protocol/extract-criteria", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            protocolId: payload.id,
            fallbackText:
              payload.full_source_preview ||
              payload.cohort_intent?.payload?.provenance?.sourcePreview ||
              payload.raw_preview ||
              payload.description ||
              "",
          }),
        })
        const extracted = (await extractResp.json()) as ExtractedCriteriaResponse
        if (!extractResp.ok || !extracted.success) {
          throw new Error(extracted.error || "Criteria extraction failed.")
        }
        setExtractedCriteria(extracted)
        setEditedInclusion(extracted.inclusion.map((c) => c.text))
        setEditedExclusion(extracted.exclusion.map((c) => c.text))
        setPdfPage(1)
        setIntakeStage("review_criteria")
        await refreshPersistedCohorts()
        addActivity({
          title: "Criteria Extracted",
          description: `Found ${extracted.inclusion.length} inclusion and ${extracted.exclusion.length} exclusion items (confidence ${Math.round(extracted.confidence * 100)}%).`,
          type: extracted.confidence >= 0.5 ? "success" : "warning",
        })
      } catch (extractError: any) {
        const msg = extractError?.message || "Unable to extract criteria."
        setUploadError(msg)
        setIntakeStage("error")
        addActivity({ title: "Criteria Extraction Failed", description: msg, type: "error" })
      } finally {
        setExtracting(false)
      }
    } catch (error: any) {
      const message = error?.message || "Unable to process protocol right now."
      setUploadError(message)
      setIntakeStage("error")
      addActivity({
        title: "Protocol Upload Failed",
        description: message,
        type: "error",
      })
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  async function handleCodeListUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file || !protocolResult) return

    setUploadingCodeList(true)
    setCodelistChoice("upload")
    setIntakeStage("codelist_processing")
    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("protocolId", protocolResult.id)
      formData.append("protocolTitle", protocolResult.title || uploadedFileName || "Uploaded Protocol")

      const response = await fetch("/api/evidence-center/cohorts/code-list-ingestion", {
        method: "POST",
        body: formData,
      })

      const payload = (await response.json()) as CodeListIngestionResponse
      if (!response.ok) throw new Error(payload.error || "Failed to ingest code list")
      if (payload.nextAction !== "finalize_required") {
        throw new Error("Code list ingestion response is missing finalize signal.")
      }

      setCodeListIngestionId(payload.ingestion?.id || null)
      setCodeListCount(payload.ingestion?.codeCount || null)
      setIntakeStage("final_review")
      await refreshPersistedCohorts()
      addActivity({
        title: "Code List Ingested",
        description: `${file.name} processed (${payload.ingestion?.codeCount ?? "?"} codes). Review and save.`,
        type: "success",
      })
    } catch (error: any) {
      const message = error?.message || "Unable to ingest code list"
      setUploadError(message)
      setIntakeStage("codelist_choice")
      addActivity({ title: "Code List Upload Failed", description: message, type: "error" })
    } finally {
      setUploadingCodeList(false)
      if (codeListInputRef.current) codeListInputRef.current.value = ""
    }
  }

  async function handleRunCodeAgentSupport() {
    if (!protocolResult) return

    setRunningCodeAgent(true)
    setCodelistChoice("agent")
    setIntakeStage("codelist_processing")
    try {
      // Use the user-confirmed (possibly edited) criteria, falling back to heuristic results.
      const allCriteria = [...editedInclusion, ...editedExclusion].filter((s) => s.trim().length > 0).slice(0, 12)
      const candidateTerms = allCriteria.length ? allCriteria : [protocolResult.description || "Protocol criterion"]
      const response = await fetch("/api/evidence-center/cohorts/code-agent-support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          protocolId: protocolResult.id,
          protocolTitle: protocolResult.title || uploadedFileName || "Uploaded Protocol",
          criteriaTerms: candidateTerms,
          deepResearch: true,
        }),
      })

      const payload = (await response.json()) as CodeAgentSupportResponse
      if (!response.ok) throw new Error(payload.error || "Failed to run code agent support")
      if (payload.nextAction !== "finalize_required") {
        throw new Error("Code agent support response is missing finalize signal.")
      }

      setCodeAgentRequestId(payload.supportRequest?.id || null)
      setCodeAgentMappings(payload.mappings || [])
      setCodeAgentWarning(payload.warning?.message || null)
      setMappingDecisions({})
      setTerminologyServer(payload.terminologyServer || null)
      setIntakeStage("final_review")
      await refreshPersistedCohorts()
      const candidateCount = (payload.mappings || []).reduce((total, entry) => total + (entry.candidates?.length || 0), 0)
      addActivity({
        title: candidateCount > 0 ? "Code Agent Support Completed" : "Code Agent Support Returned No Matches",
        description:
          candidateCount > 0
            ? `Generated terminology candidates for ${payload.mappings?.length ?? 0} criteria via Athena. Review and save.`
            : payload.warning?.message || "No terminology candidates were returned. Refine criteria text or upload a codelist.",
        type: candidateCount > 0 ? "info" : "warning",
      })
    } catch (error: any) {
      const message = error?.message || "Unable to run code agent support"
      setUploadError(message)
      setIntakeStage("codelist_choice")
      addActivity({ title: "Code Agent Support Failed", description: message, type: "error" })
    } finally {
      setRunningCodeAgent(false)
    }
  }

  async function handleRequestCodeSetDetails() {
    if (!protocolResult) return

    setRequestingCodeSet(true)
    try {
      const response = await fetch("/api/evidence-center/cohorts/code-set-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          protocolId: protocolResult.id,
          protocolTitle: protocolResult.title || uploadedFileName || "Uploaded Protocol",
          sourceFileName: uploadedFileName || "unknown-file",
          extractionMethod: protocolResult.extraction_method,
          missingCodeSets: ["Unspecified code set details"],
          rationale: "Protocol extraction did not find explicit code sets for one or more criteria.",
        }),
      })

      const payload = (await response.json()) as CodeSetRequestResponse
      if (!response.ok) throw new Error(payload.error || "Failed to submit code set request.")

      setRequestedCodeSet(true)
      setCodeSetRequestId(payload.request?.id || null)
      setIntakeStage("awaiting_code_set_details")
      addActivity({
        title: "Code Set Requested",
        description: payload.message || "Requested protocol owner to provide missing code sets.",
        type: "warning",
      })
    } catch (error: any) {
      const message = error?.message || "Unable to submit code set request."
      setUploadError(message)
      addActivity({
        title: "Code Set Request Failed",
        description: message,
        type: "error",
      })
    } finally {
      setRequestingCodeSet(false)
    }
  }

  async function handleFinalizeCohortIntent() {
    if (!protocolResult?.id || finalizingIntent) return
    if (hasPendingMappingReviews) {
      setUploadError("Please approve or reject each mapping candidate before saving.")
      return
    }

    setFinalizingIntent(true)
    setIntakeStage("saving")
    try {
      const mappingReviews = (codeAgentMappings || [])
        .map((entry, index) => {
          const decision = mappingDecisions[`${entry.term}::${index}`]
          if (!decision) return null
          return {
            term: entry.term,
            decision,
          }
        })
        .filter((entry): entry is { term: string; decision: MappingDecision } => Boolean(entry))

      // Send the user-edited criteria so the saved cohort reflects edits made in the
      // Confirm Criteria step. Without this the server falls back to the extractor's
      // original output and the user's edits are silently discarded.
      const editedCriteria = [
        ...editedInclusion
          .map((s) => s.trim())
          .filter((s) => s.length > 0)
          .map((label) => ({ label, class: "inclusion" as const })),
        ...editedExclusion
          .map((s) => s.trim())
          .filter((s) => s.length > 0)
          .map((label) => ({ label, class: "exclusion" as const })),
      ]

      const response = await fetch("/api/evidence-center/cohorts/finalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          protocolId: protocolResult.id,
          mappingReviews,
          ...(editedCriteria.length > 0 ? { editedCriteria } : {}),
        }),
      })

      const payload = await response.json().catch(() => ({} as any))
      if (!response.ok) {
        setIntakeStage("final_review")
        throw new Error(payload?.error || "Unable to finalize cohort intent.")
      }
      if (payload?.success !== true) {
        setIntakeStage("final_review")
        throw new Error(payload?.error || "Finalize response did not confirm success.")
      }

      setIntakeStage("completed")
      await refreshPersistedCohorts()
      if (payload?.idempotent) {
        addActivity({
          title: "Cohort Already Stored",
          description: "Cohort definition was already persisted in the Cohort Library.",
          type: "info",
        })
      } else {
        addActivity({
          title: "Cohort Stored",
          description: "Cohort definition is now available in the Cohort Library.",
          type: "success",
        })
        // NOTE: stubbed — Option B Phase 1 will enqueue a Prefect
        // materialization flow here and poll status via
        // /api/evidence-center/cohorts/materialize/[runId].
        addActivity({
          title: "Materializing in Background",
          description:
            "Cohort is being materialized against the CDM. Track progress in the Pipelines tab.",
          type: "info",
        })
      }
    } catch (error: any) {
      const message = error?.message || "Unable to finalize cohort intent."
      setUploadError(message)
      addActivity({
        title: "Finalize Cohort Failed",
        description: message,
        type: "error",
      })
    } finally {
      setFinalizingIntent(false)
    }
  }

  function resetNewCohortWizard() {
    setNewCohortStep(1)
    setNewCohortName("")
    setNewCohortCategory("General")
    setNewCohortDescription("")
    setNewCohortTags("")
    setManualExclusionsText("")
    setNewCohortCriteria([
      {
        id: `criterion-${Date.now()}`,
        class: "inclusion",
        field: "Diagnosis",
        operator: "contains",
        value: "",
      },
    ])
    setNewCohortError(null)
  }

  async function handleCreateNewCohort() {
    const validCriteria = newCohortCriteria
      .map((criterion) => ({ ...criterion, value: criterion.value.trim() }))
      .filter((criterion) => criterion.value.length > 0)

    if (!newCohortName.trim()) {
      setNewCohortError("Name is required.")
      setNewCohortStep(3)
      return
    }

    if (validCriteria.length === 0) {
      setNewCohortError("Add at least one inclusion or exclusion criterion.")
      setNewCohortStep(1)
      return
    }

    setCreatingCohort(true)
    setNewCohortError(null)
    try {
      const response = await fetch("/api/evidence-center/cohorts/definitions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCohortName.trim(),
          category: newCohortCategory.trim() || "General",
          description: newCohortDescription.trim(),
          tags: newCohortTags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
          manualExclusions: manualExclusionsText
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean),
          criteria: validCriteria.map((criterion) => ({
            label: `${criterion.field} ${criterion.operator} ${criterion.value}`,
            class: criterion.class,
            domain: mapBuilderFieldToDomain(criterion.field),
            operator: criterion.operator,
            value: criterion.value,
          })),
        }),
      })

      const payload = await response.json().catch(() => ({} as any))
      if (!response.ok) {
        throw new Error(payload?.error || "Unable to create cohort definition.")
      }

      addActivity({
        title: "Cohort Draft Created",
        description: `Created ${newCohortName.trim()} with ${validCriteria.length} criteria.`,
        type: "success",
      })
      await refreshPersistedCohorts()
      setNewCohortOpen(false)
      resetNewCohortWizard()
    } catch (error: any) {
      const message = error?.message || "Unable to create cohort definition."
      setNewCohortError(message)
      addActivity({ title: "Cohort Creation Failed", description: message, type: "error" })
    } finally {
      setCreatingCohort(false)
    }
  }

  async function handleCleanupStaleIntakes() {
    if (cleaningStaleIntakes) return

    setCleaningStaleIntakes(true)
    try {
      const response = await fetch("/api/evidence-center/cohorts/intents/cleanup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ olderThanDays: 7, dryRun: false }),
      })

      const payload = await response.json().catch(() => ({} as any))
      if (!response.ok || payload?.success !== true) {
        throw new Error(payload?.error || "Unable to clean stale protocol intakes.")
      }

      const deletedCount = Number(payload?.data?.deletedCount || 0)
      await refreshPersistedCohorts()
      addActivity({
        title: deletedCount > 0 ? "Stale Intakes Cleaned" : "No Stale Intakes",
        description:
          deletedCount > 0
            ? `Removed ${deletedCount} stale unsaved intake artifact${deletedCount === 1 ? "" : "s"}.`
            : "No stale unsaved intake artifacts found.",
        type: deletedCount > 0 ? "success" : "info",
      })
    } catch (error: any) {
      const message = error?.message || "Unable to clean stale protocol intakes."
      setUploadError(message)
      addActivity({
        title: "Cleanup Failed",
        description: message,
        type: "error",
      })
    } finally {
      setCleaningStaleIntakes(false)
    }
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 pt-4 pb-20">
      <div className="w-full space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search cohorts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-10 pr-4 rounded-lg border border-input bg-background text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>

            <div className="flex items-center gap-2">
              <Button variant={categoryFilter === "all" ? "default" : "outline"} size="sm" onClick={() => setCategoryFilter("all")}>All</Button>
              {categories.map((category) => (
                <Button key={category} variant={categoryFilter === category ? "default" : "outline"} size="sm" onClick={() => setCategoryFilter(category)}>
                  {category}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={handleProtocolFileSelect}
            />
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => {
                // File picker first — the workflow modal opens after a file is chosen.
                fileInputRef.current?.click()
              }}
              disabled={uploading || extracting || cleaningStaleIntakes}
            >
              {uploading || extracting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              Upload Protocol
            </Button>
            <Button
              variant="outline"
              className="gap-2"
              onClick={handleCleanupStaleIntakes}
              disabled={cleaningStaleIntakes || uploading || extracting}
            >
              {cleaningStaleIntakes ? <Loader2 className="h-4 w-4 animate-spin" /> : <AlertTriangle className="h-4 w-4" />}
              Cleanup Stale Intakes
            </Button>
            <Button
              className="gap-2"
              onClick={() => {
                resetNewCohortWizard()
                setNewCohortOpen(true)
              }}
            >
              <Plus className="h-4 w-4" />
              New Cohort
            </Button>
          </div>
        </div>

        <Dialog open={newCohortOpen} onOpenChange={setNewCohortOpen}>
          <DialogContent className="max-w-4xl max-h-[88vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Library className="h-4 w-4 text-primary" />
                New Cohort Builder
              </DialogTitle>
              <DialogDescription>
                Build a cohort in three steps: define criteria, optionally set manual exclusions, then document metadata and save.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { step: 1, title: "Define Criteria" },
                  { step: 2, title: "Manual Exclusions" },
                  { step: 3, title: "Document & Save" },
                ].map((item) => (
                  <div
                    key={item.step}
                    className={cn(
                      "rounded-md border px-3 py-2 text-xs font-medium",
                      newCohortStep === item.step
                        ? "border-primary bg-primary/5 text-primary"
                        : newCohortStep > item.step
                          ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                          : "border-border bg-muted/20 text-muted-foreground"
                    )}
                  >
                    {item.step}. {item.title}
                  </div>
                ))}
              </div>

              {newCohortError && (
                <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                  {newCohortError}
                </div>
              )}

              {newCohortStep === 1 && (
                <div className="space-y-3">
                  <div className="text-sm font-semibold text-foreground">Selection Criteria</div>
                  <p className="text-xs text-muted-foreground">
                    Create inclusion and exclusion filters with explicit AND/OR style entries. This draft stores your rule logic for downstream refinement.
                  </p>

                  <div className="space-y-2">
                    {newCohortCriteria.map((criterion, index) => (
                      <div key={criterion.id} className="grid grid-cols-12 gap-2 rounded-md border border-border bg-muted/20 p-2">
                        <select
                          value={criterion.class}
                          onChange={(e) => {
                            const next = e.target.value as BuilderCriterionClass
                            setNewCohortCriteria((items) =>
                              items.map((item, i) => (i === index ? { ...item, class: next } : item))
                            )
                          }}
                          className="col-span-12 sm:col-span-2 h-9 rounded border border-input bg-background px-2 text-xs"
                        >
                          <option value="inclusion">Inclusion</option>
                          <option value="exclusion">Exclusion</option>
                        </select>

                        <select
                          value={criterion.field}
                          onChange={(e) => {
                            const next = e.target.value
                            setNewCohortCriteria((items) =>
                              items.map((item, i) => (i === index ? { ...item, field: next } : item))
                            )
                          }}
                          className="col-span-12 sm:col-span-3 h-9 rounded border border-input bg-background px-2 text-xs"
                        >
                          <option>Diagnosis</option>
                          <option>Age</option>
                          <option>Gender</option>
                          <option>Race</option>
                          <option>Ethnicity</option>
                          <option>Visit count</option>
                          <option>Document volume</option>
                          <option>Free text term</option>
                        </select>

                        <select
                          value={criterion.operator}
                          onChange={(e) => {
                            const next = e.target.value
                            setNewCohortCriteria((items) =>
                              items.map((item, i) => (i === index ? { ...item, operator: next } : item))
                            )
                          }}
                          className="col-span-12 sm:col-span-2 h-9 rounded border border-input bg-background px-2 text-xs"
                        >
                          <option value="contains">contains</option>
                          <option value="=">=</option>
                          <option value=">=">&gt;=</option>
                          <option value="<=">&lt;=</option>
                          <option value="between">between</option>
                        </select>

                        <input
                          value={criterion.value}
                          onChange={(e) => {
                            const next = e.target.value
                            setNewCohortCriteria((items) =>
                              items.map((item, i) => (i === index ? { ...item, value: next } : item))
                            )
                          }}
                          placeholder="Value (e.g., E11.*, age 18-65, Female)"
                          className="col-span-12 sm:col-span-4 h-9 rounded border border-input bg-background px-2 text-xs"
                        />

                        <Button
                          variant="ghost"
                          size="sm"
                          className="col-span-12 sm:col-span-1 h-9 text-xs text-destructive"
                          onClick={() => {
                            setNewCohortCriteria((items) => items.filter((_, i) => i !== index))
                          }}
                          disabled={newCohortCriteria.length === 1}
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setNewCohortCriteria((items) => [
                        ...items,
                        {
                          id: `criterion-${Date.now()}-${items.length}`,
                          class: "inclusion",
                          field: "Diagnosis",
                          operator: "contains",
                          value: "",
                        },
                      ])
                    }}
                  >
                    + Add Criterion
                  </Button>
                </div>
              )}

              {newCohortStep === 2 && (
                <div className="space-y-3">
                  <div className="text-sm font-semibold text-foreground">Manual Patient Exclusions</div>
                  <p className="text-xs text-muted-foreground">
                    Optionally add patient identifiers or notes for known edge cases and data-quality exclusions. One line per exclusion.
                  </p>
                  <textarea
                    value={manualExclusionsText}
                    onChange={(e) => setManualExclusionsText(e.target.value)}
                    rows={8}
                    placeholder="patient-1234\nMRN-22091\nOutlier due to missing baseline labs"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
              )}

              {newCohortStep === 3 && (
                <div className="space-y-4">
                  <div className="text-sm font-semibold text-foreground">Document and Save</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">Cohort Name</label>
                      <input
                        value={newCohortName}
                        onChange={(e) => setNewCohortName(e.target.value)}
                        placeholder="Heart Failure Registry - Active Patients"
                        className="w-full h-9 rounded border border-input bg-background px-2 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">Category</label>
                      <input
                        value={newCohortCategory}
                        onChange={(e) => setNewCohortCategory(e.target.value)}
                        placeholder="Cardiology"
                        className="w-full h-9 rounded border border-input bg-background px-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">Clinical Description</label>
                    <textarea
                      value={newCohortDescription}
                      onChange={(e) => setNewCohortDescription(e.target.value)}
                      rows={4}
                      placeholder="Describe purpose, population, and important caveats."
                      className="w-full rounded border border-input bg-background px-2 py-2 text-sm"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">Tags (comma separated)</label>
                    <input
                      value={newCohortTags}
                      onChange={(e) => setNewCohortTags(e.target.value)}
                      placeholder="HF, NYHA, adult"
                      className="w-full h-9 rounded border border-input bg-background px-2 text-sm"
                    />
                  </div>

                  <div className="rounded-md border border-border bg-muted/30 p-3 text-xs text-muted-foreground space-y-1">
                    <div>Criteria configured: {newCohortCriteria.filter((entry) => entry.value.trim().length > 0).length}</div>
                    <div>Manual exclusions: {manualExclusionsText.split("\n").map((x) => x.trim()).filter(Boolean).length}</div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-border">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setNewCohortStep((step) => (step === 1 ? 1 : ((step - 1) as 1 | 2 | 3)))}
                  disabled={newCohortStep === 1 || creatingCohort}
                >
                  ← Back
                </Button>

                {newCohortStep < 3 ? (
                  <Button
                    size="sm"
                    onClick={() => setNewCohortStep((step) => (step === 3 ? 3 : ((step + 1) as 1 | 2 | 3)))}
                    disabled={creatingCohort}
                  >
                    Next →
                  </Button>
                ) : (
                  <Button size="sm" onClick={handleCreateNewCohort} disabled={creatingCohort}>
                    {creatingCohort ? <><Loader2 className="h-3 w-3 animate-spin mr-1" /> Saving...</> : "Save Cohort"}
                  </Button>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={intakeModalOpen} onOpenChange={setIntakeModalOpen}>
          <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                Protocol Intake Workflow
              </DialogTitle>
              <DialogDescription>
                Track upload, extraction progress, and next required interactions until the cohort definition is stored in the Cohort Library.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="rounded-lg border border-border bg-card p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-semibold text-foreground">Workflow Progress</div>
                  {uploadedFileName && <span className="text-xs text-muted-foreground">File: {uploadedFileName}</span>}
                </div>

                <div className="space-y-2">
                  {visibleWorkflowSteps.map((step, index) => (
                    <div
                      key={step.key}
                      className="intake-step-enter flex items-start gap-3 rounded-md border border-border/60 bg-muted/20 p-3"
                      style={{ animationDelay: `${index * 70}ms` }}
                    >
                      <div className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-border bg-background text-xs">
                        {step.done ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : step.active && (
                          (intakeStage === "uploading" && step.key === "upload") ||
                          (intakeStage === "extracting" && step.key === "extract") ||
                          (intakeStage === "codelist_processing" && step.key === "codelist") ||
                          (intakeStage === "saving" && step.key === "save")
                        ) ? (
                          <Loader2 className="h-3 w-3 animate-spin text-primary" />
                        ) : (
                          <span className="text-muted-foreground">{index + 1}</span>
                        )}
                      </div>
                      <div className="space-y-1">
                        <div className="text-sm font-medium text-foreground">{step.label}</div>
                        <div className="text-xs text-muted-foreground">{step.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {uploadError && (
                <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                  {uploadError}
                </div>
              )}

              {protocolResult && (
                <div className="rounded-lg border border-border bg-card p-4 space-y-4">
                  <div
                    className={cn(
                      "rounded-md border px-3 py-2 text-xs",
                      usingRemoteDocling
                        ? "border-emerald-300/60 bg-emerald-50 text-emerald-800"
                        : "border-amber-300/60 bg-amber-50 text-amber-800"
                    )}
                  >
                    {usingRemoteDocling
                      ? "Remote Docling extraction succeeded."
                      : "Remote Docling unavailable — fallback parser was used."}
                  </div>

                  {/* ===== Step 3: Side-by-side criteria review ===== */}
                  {intakeStage === "review_criteria" && extractedCriteria && (
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-semibold text-foreground">Confirm Inclusion / Exclusion Criteria</h3>
                          <p className="text-xs text-muted-foreground mt-1">{extractedCriteria.agentRecommendation}</p>
                        </div>
                        <span
                          className={cn(
                            "shrink-0 inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
                            extractedCriteria.confidence >= 0.8
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-300"
                              : extractedCriteria.confidence >= 0.5
                                ? "bg-amber-50 text-amber-700 border border-amber-300"
                                : "bg-destructive/10 text-destructive border border-destructive/30"
                          )}
                        >
                          {Math.round(extractedCriteria.confidence * 100)}% confidence · {extractedCriteria.method}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* Left: source PDF (browser-native viewer, scrolled to page) */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Source PDF</h4>
                            <div className="flex items-center gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 px-2 text-xs"
                                onClick={() => setPdfPage((p) => Math.max(1, p - 1))}
                              >
                                ← Page
                              </Button>
                              <span className="text-xs text-muted-foreground tabular-nums">{pdfPage}</span>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 px-2 text-xs"
                                onClick={() => setPdfPage((p) => p + 1)}
                              >
                                Page →
                              </Button>
                            </div>
                          </div>
                          <iframe
                            key={`${protocolResult.id}-${pdfPage}`}
                            src={`/api/protocol/${protocolResult.id}/raw#page=${pdfPage}`}
                            title="Source protocol PDF"
                            className="w-full h-[480px] rounded-md border border-border bg-background"
                          />
                          <p className="text-[11px] text-muted-foreground">
                            Tip: use the page controls or the viewer's own controls to locate the inclusion / exclusion section.
                          </p>
                        </div>

                        {/* Right: editable criteria */}
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Inclusion Criteria</h4>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 px-2 text-xs"
                                onClick={() => setEditedInclusion((arr) => [...arr, ""])}
                              >
                                + Add
                              </Button>
                            </div>
                            <ul className="space-y-1 max-h-[200px] overflow-y-auto pr-1">
                              {editedInclusion.length === 0 ? (
                                <li className="text-xs text-muted-foreground italic">No inclusion criteria extracted. Use “+ Add”.</li>
                              ) : editedInclusion.map((item, idx) => (
                                <li key={`inc-${idx}`} className="flex gap-1">
                                  <textarea
                                    value={item}
                                    onChange={(e) => {
                                      const v = e.target.value
                                      setEditedInclusion((arr) => arr.map((x, i) => (i === idx ? v : x)))
                                    }}
                                    rows={2}
                                    className="flex-1 rounded border border-border bg-background px-2 py-1 text-xs resize-y focus:outline-none focus:ring-1 focus:ring-primary/40"
                                  />
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 px-1 text-xs text-destructive shrink-0"
                                    onClick={() => setEditedInclusion((arr) => arr.filter((_, i) => i !== idx))}
                                  >
                                    ×
                                  </Button>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Exclusion Criteria</h4>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 px-2 text-xs"
                                onClick={() => setEditedExclusion((arr) => [...arr, ""])}
                              >
                                + Add
                              </Button>
                            </div>
                            <ul className="space-y-1 max-h-[200px] overflow-y-auto pr-1">
                              {editedExclusion.length === 0 ? (
                                <li className="text-xs text-muted-foreground italic">No exclusion criteria extracted. Use “+ Add”.</li>
                              ) : editedExclusion.map((item, idx) => (
                                <li key={`exc-${idx}`} className="flex gap-1">
                                  <textarea
                                    value={item}
                                    onChange={(e) => {
                                      const v = e.target.value
                                      setEditedExclusion((arr) => arr.map((x, i) => (i === idx ? v : x)))
                                    }}
                                    rows={2}
                                    className="flex-1 rounded border border-border bg-background px-2 py-1 text-xs resize-y focus:outline-none focus:ring-1 focus:ring-primary/40"
                                  />
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 px-1 text-xs text-destructive shrink-0"
                                    onClick={() => setEditedExclusion((arr) => arr.filter((_, i) => i !== idx))}
                                  >
                                    ×
                                  </Button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                        <Button
                          size="sm"
                          onClick={() => {
                            // Trim empties and advance to codelist step.
                            setEditedInclusion((arr) => arr.map((s) => s.trim()).filter(Boolean))
                            setEditedExclusion((arr) => arr.map((s) => s.trim()).filter(Boolean))
                            setIntakeStage("codelist_choice")
                          }}
                          disabled={editedInclusion.filter((s) => s.trim()).length === 0 && editedExclusion.filter((s) => s.trim()).length === 0}
                        >
                          Confirm Criteria →
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* ===== Step 4: Codelist choice ===== */}
                  {intakeStage === "codelist_choice" && (
                    <div className="space-y-3">
                      <h3 className="text-sm font-semibold text-foreground">Add a Codelist</h3>
                      <p className="text-xs text-muted-foreground">
                        Choose one: upload an existing codelist spreadsheet (CSV / JSON), or let the agent build one by searching Athena terminology for each criterion.
                      </p>
                      <input
                        ref={codeListInputRef}
                        type="file"
                        accept=".csv,.txt,.json,text/csv,text/plain,application/json"
                        className="hidden"
                        onChange={handleCodeListUpload}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => codeListInputRef.current?.click()}
                          disabled={uploadingCodeList}
                          className="text-left rounded-lg border border-border bg-background p-4 hover:border-primary/40 hover:bg-muted/30 transition-colors disabled:opacity-60 disabled:pointer-events-none"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <Upload className="h-4 w-4 text-primary" />
                            <span className="text-sm font-semibold">Upload Codelist</span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            CSV / JSON with columns: concept_id, code, vocabulary, name.
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={handleRunCodeAgentSupport}
                          disabled={runningCodeAgent}
                          className="text-left rounded-lg border border-primary/40 bg-primary/5 p-4 hover:border-primary/60 hover:bg-primary/10 transition-colors disabled:opacity-60 disabled:pointer-events-none"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <Library className="h-4 w-4 text-primary" />
                            <span className="text-sm font-semibold">Agent Build Codelist</span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Search Athena terminology for each of {editedInclusion.length + editedExclusion.length} confirmed criteria.
                          </p>
                        </button>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-border">
                        <Button size="sm" variant="ghost" onClick={() => setIntakeStage("review_criteria")}>← Back to criteria</Button>
                        <Button size="sm" variant="ghost" onClick={handleRequestCodeSetDetails} disabled={requestingCodeSet}>
                          {requestingCodeSet ? "Submitting..." : "Request from protocol owner"}
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* ===== Codelist processing spinner ===== */}
                  {intakeStage === "codelist_processing" && (
                    <div className="flex flex-col items-center justify-center py-12 gap-3">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      <p className="text-sm text-muted-foreground">
                        {codelistChoice === "agent"
                          ? `Agent searching Athena for ${editedInclusion.length + editedExclusion.length} criteria...`
                          : "Ingesting code list..."}
                      </p>
                    </div>
                  )}

                  {/* ===== Step 5: Final review ===== */}
                  {(intakeStage === "final_review" || intakeStage === "saving" || intakeStage === "completed") && (
                    <div className="space-y-4">
                      <h3 className="text-sm font-semibold text-foreground">Final Review</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="rounded-md border border-border bg-muted/30 p-3">
                          <div className="font-semibold uppercase text-muted-foreground tracking-wide text-[10px] mb-2">Inclusion ({editedInclusion.length})</div>
                          <ul className="space-y-1">
                            {editedInclusion.map((c, i) => <li key={i} className="text-foreground">• {c}</li>)}
                          </ul>
                        </div>
                        <div className="rounded-md border border-border bg-muted/30 p-3">
                          <div className="font-semibold uppercase text-muted-foreground tracking-wide text-[10px] mb-2">Exclusion ({editedExclusion.length})</div>
                          <ul className="space-y-1">
                            {editedExclusion.map((c, i) => <li key={i} className="text-foreground">• {c}</li>)}
                          </ul>
                        </div>
                      </div>

                      <div className="rounded-md border border-border bg-muted/30 p-3 text-xs space-y-2">
                        <div className="font-semibold uppercase text-muted-foreground tracking-wide text-[10px]">Codelist</div>
                        {codeListIngestionId && (
                          <div className="text-foreground">
                            Uploaded · {codeListCount ?? "?"} codes · <span className="text-muted-foreground">{codeListIngestionId}</span>
                          </div>
                        )}
                        {codeAgentRequestId && (
                          <div className="space-y-2">
                            <div className="text-foreground">
                              Built by agent · {codeAgentMappings?.length ?? 0} terms · <span className="text-muted-foreground">{terminologyServer}</span>
                            </div>
                            <div className="rounded border border-border/60 bg-background p-2 text-[11px] text-muted-foreground">
                              Review each mapping candidate and approve or reject before saving.
                            </div>
                            {codeAgentWarning && (
                              <div className="rounded border border-amber-300/60 bg-amber-50 p-2 text-[11px] text-amber-800">
                                {codeAgentWarning}
                              </div>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[200px] overflow-y-auto">
                              {codeAgentMappings?.map((entry, index) => {
                                const decisionKey = `${entry.term}::${index}`
                                const decision = mappingDecisions[decisionKey]
                                return (
                                <div key={decisionKey} className="rounded border border-border/60 bg-background p-2 space-y-2">
                                  <div className="text-[11px] font-medium text-foreground line-clamp-2">{entry.term}</div>
                                  <div className="text-[10px] text-muted-foreground mt-1">
                                    {(entry.candidates || []).slice(0, 2).map((c) => `${c.vocabulary || ""} ${c.code || ""} ${c.conceptName}`.trim()).join(" / ") || "No candidates"}
                                  </div>
                                  <div className="flex items-center justify-between gap-2">
                                    <span className={cn(
                                      "text-[10px] font-medium",
                                      decision === "approved"
                                        ? "text-emerald-700"
                                        : decision === "rejected"
                                          ? "text-destructive"
                                          : "text-amber-700"
                                    )}>
                                      {decision === "approved"
                                        ? "Approved"
                                        : decision === "rejected"
                                          ? "Rejected"
                                          : "Pending review"}
                                    </span>
                                    <div className="flex items-center gap-1">
                                      <Button
                                        size="sm"
                                        variant={decision === "approved" ? "default" : "outline"}
                                        className="h-6 px-2 text-[10px]"
                                        onClick={() => setMappingDecisions((prev) => ({ ...prev, [decisionKey]: "approved" }))}
                                      >
                                        Approve
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant={decision === "rejected" ? "destructive" : "outline"}
                                        className="h-6 px-2 text-[10px]"
                                        onClick={() => setMappingDecisions((prev) => ({ ...prev, [decisionKey]: "rejected" }))}
                                      >
                                        Reject
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              )})}
                            </div>
                          </div>
                        )}
                        {!codeListIngestionId && !codeAgentRequestId && (
                          <div className="text-muted-foreground">No codelist attached.</div>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
                        <Button size="sm" variant="ghost" onClick={() => setIntakeStage("codelist_choice")} disabled={intakeStage !== "final_review"}>
                          ← Change codelist
                        </Button>
                        {intakeStage !== "completed" ? (
                          <Button
                            size="sm"
                            onClick={handleFinalizeCohortIntent}
                            disabled={finalizingIntent || intakeStage === "saving" || hasPendingMappingReviews}
                          >
                            {intakeStage === "saving" ? (
                              <><Loader2 className="h-3 w-3 animate-spin mr-1" /> Saving...</>
                            ) : (
                              "Confirm and Save to Cohort Library"
                            )}
                          </Button>
                        ) : (
                          <Button size="sm" variant="outline" onClick={() => setIntakeModalOpen(false)}>Close</Button>
                        )}
                      </div>

                      {intakeStage === "completed" && (
                        <div className="rounded-md border border-emerald-300/60 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4" />
                          Cohort definition saved to the Cohort Library.
                        </div>
                      )}
                    </div>
                  )}

                  {/* Loading state during upload+extract */}
                  {(intakeStage === "uploading" || intakeStage === "extracting") && (
                    <div className="flex flex-col items-center justify-center py-10 gap-3">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      <p className="text-sm text-muted-foreground">
                        {intakeStage === "uploading"
                          ? "Sending PDF to Docling remote extraction..."
                          : "Locating inclusion / exclusion criteria..."}
                      </p>
                    </div>
                  )}

                  {protocolResult.extraction_method && intakeStage === "completed" && (
                    <p className="text-[11px] text-muted-foreground">Extraction method: {protocolResult.extraction_method}</p>
                  )}

                  {intakeStage === "awaiting_code_set_details" && (
                    <div className="rounded-md border border-amber-300/60 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                      Workflow paused: waiting for protocol owner to provide code set details before final cohort storage.
                    </div>
                  )}
                </div>
              )}

              {(intakeStage === "idle" || (intakeStage === "error" && !uploadedFileName)) && (
                <div className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                  Select a protocol file to start intake.
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCohorts.map((cohort) => (
            <CohortCard key={cohort.id} cohort={cohort} />
          ))}
        </div>

        {filteredCohorts.length === 0 && (
          <div className="p-12 text-center text-muted-foreground rounded-lg border border-dashed border-border">
            No cohorts found matching your criteria.
          </div>
        )}
      </div>
    </div>
  )
}
