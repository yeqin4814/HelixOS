import { EvidenceStudy, EvidenceStudyOrigin, EvidenceStudyStage, EvidenceStudyStageStatus, StudyStatus, StakeholderType } from "./types"

export type WorkflowElement = "population" | "intervention" | "comparator" | "outcome"

export interface WorkflowStudyDraftInput {
    studyId?: string
    element: WorkflowElement
    stakeholderMode: StakeholderType
    templateId: string
    templateName?: string
    studyObjective: string
    researchQuestion: string
    hypothesis: string
    detailA: string
    detailB: string
    selectedSourceId?: string
}

export interface SavedWorkflowStudy {
    id: string
    title: string
    status: "draft" | "locked" | "governance_approved"
    phase: string
    owner: string
    population: string
    updatedAt: string
    createdAt: string
    element: WorkflowElement
    stakeholderMode: StakeholderType
    templateId: string
    templateName: string
    studyObjective: string
    researchQuestion: string
    hypothesis: string
    detailA: string
    detailB: string
    selectedSourceId?: string
    lockStatus?: "unlocked" | "locked"
    version?: string
    digitalSignature?: string
}

/**
 * Unified Evidence Study Helpers
 */

export function createDefaultEvidenceStudy(
    id: string, 
    title: string, 
    origin: EvidenceStudyOrigin = "wizard",
    owner: string = "Current User"
): EvidenceStudy {
    const now = new Date().toISOString();
    return {
        id,
        title,
        description: "",
        origin,
        status: "active",
        stage: "intake",
        stageStatus: "in_progress",
        owner,
        updatedAt: now,
        createdAt: now,
        artifacts: [],
        gateChecks: {
            intake: { requiredArtifacts: ["pico"], completedChecks: [], lockedReason: null },
            feasibility: { requiredArtifacts: ["feasibility_certificate"], completedChecks: [], lockedReason: "Intake gate not cleared" },
            analytic_design: { requiredArtifacts: ["analytic_model"], completedChecks: [], lockedReason: "Feasibility gate not cleared" },
            execution_review: { requiredArtifacts: ["execution_plan"], completedChecks: [], lockedReason: "Analytic design gate not cleared" },
            governance: { requiredArtifacts: [], completedChecks: [], lockedReason: "Execution review gate not cleared" },
            reporting: { requiredArtifacts: ["final_report"], completedChecks: [], lockedReason: "Governance gate not cleared" },
        },
        provenance: {},
        pushback: {
            eligible: origin === "protocol_engine_import",
            lastPushedAt: null
        }
    };
}

export function convertSavedWorkflowToEvidenceStudy(saved: SavedWorkflowStudy): EvidenceStudy {
    const study = createDefaultEvidenceStudy(saved.id, saved.title, "wizard", saved.owner);
    study.createdAt = saved.createdAt;
    study.updatedAt = saved.updatedAt;
    
    // Map PICO data as initial artifact if present
    if (saved.studyObjective || saved.hypothesis) {
        study.artifacts.push({
            id: `pico-${saved.id}`,
            type: "pico",
            name: "Initial PICO",
            uri: `internal://evidence/pico/${saved.id}`,
            source: "manual",
            metadata: {
                objective: saved.studyObjective,
                question: saved.researchQuestion,
                hypothesis: saved.hypothesis
            }
        });
        if (study.gateChecks.intake) {
            study.gateChecks.intake.completedChecks = ["pico"];
            study.stage = "feasibility";
            study.stageStatus = "in_progress";
        }
    }

    return study;
}

const WORKFLOW_STUDIES_KEY = "helix_evidence_workflow_studies"

function humanizeElement(element: WorkflowElement): string {
    return element.charAt(0).toUpperCase() + element.slice(1)
}

function safeParseSavedStudies(raw: string | null): SavedWorkflowStudy[] {
    if (!raw) return []
    try {
        const parsed = JSON.parse(raw) as SavedWorkflowStudy[]
        return Array.isArray(parsed) ? parsed : []
    } catch {
        return []
    }
}

function objectiveToTitle(element: WorkflowElement, objective: string) {
    const text = objective.trim()
    if (!text) return `${humanizeElement(element)} Study Draft`
    return text.length > 90 ? `${text.slice(0, 87)}...` : text
}

export function getSavedWorkflowStudies(): SavedWorkflowStudy[] {
    if (typeof window === "undefined") return []
    const raw = localStorage.getItem(WORKFLOW_STUDIES_KEY)
    return safeParseSavedStudies(raw)
}

export function getSavedWorkflowStudyById(id: string): SavedWorkflowStudy | null {
    return getSavedWorkflowStudies().find((study) => study.id === id) || null
}

export function upsertWorkflowStudy(input: WorkflowStudyDraftInput): SavedWorkflowStudy {
    if (typeof window === "undefined") {
        return {
            id: "WF-LOCAL",
            title: objectiveToTitle(input.element, input.studyObjective),
            status: "draft",
            phase: `Protocol Design - ${humanizeElement(input.element)}`,
            owner: "Current User",
            population: input.element === "population" ? (input.detailA || "Population Draft") : `${humanizeElement(input.element)} Draft`,
            updatedAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            element: input.element,
            stakeholderMode: input.stakeholderMode,
            templateId: input.templateId,
            templateName: input.templateName || "Draft Template",
            studyObjective: input.studyObjective,
            researchQuestion: input.researchQuestion,
            hypothesis: input.hypothesis,
            detailA: input.detailA,
            detailB: input.detailB,
        }
    }

    const now = new Date().toISOString()
    const studies = getSavedWorkflowStudies()
    const existingIndex = input.studyId
        ? studies.findIndex((study) => study.id === input.studyId)
        : -1
    const existing = existingIndex >= 0 ? studies[existingIndex] : null

    const savedStudy: SavedWorkflowStudy = {
        id: existing?.id || input.studyId || `WF-${input.element.toUpperCase()}-${Date.now()}`,
        title: objectiveToTitle(input.element, input.studyObjective),
        status: "draft",
        phase: `Protocol Design - ${humanizeElement(input.element)}`,
        owner: "Current User",
        population: input.element === "population" ? (input.detailA || "Population Draft") : `${humanizeElement(input.element)} Draft`,
        updatedAt: now,
        createdAt: existing?.createdAt || now,
        element: input.element,
        stakeholderMode: input.stakeholderMode,
        templateId: input.templateId,
        templateName: input.templateName || "Draft Template",
        studyObjective: input.studyObjective,
        researchQuestion: input.researchQuestion,
        hypothesis: input.hypothesis,
        detailA: input.detailA,
        detailB: input.detailB,
        selectedSourceId: input.selectedSourceId,
    }

    const next = existingIndex >= 0
        ? [savedStudy, ...studies.filter((_, index) => index !== existingIndex)]
        : [savedStudy, ...studies]

    localStorage.setItem(WORKFLOW_STUDIES_KEY, JSON.stringify(next))
    return savedStudy
}
export async function fetchSavedWorkflowStudiesAsync(): Promise<SavedWorkflowStudy[]> {
    try {
        const response = await fetch('/api/evidence/studies');
        const data = await response.json();
        return data.studies || [];
    } catch (error) {
        console.error("Failed to fetch studies from API", error);
        return getSavedWorkflowStudies(); // Fallback to localStorage
    }
}

export async function upsertWorkflowStudyAsync(input: WorkflowStudyDraftInput): Promise<SavedWorkflowStudy> {
    try {
        const response = await fetch('/api/evidence/studies', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(input)
        });
        const data = await response.json();
        return data.study;
    } catch (error) {
        console.error("Failed to upsert study to API", error);
        return upsertWorkflowStudy(input); // Fallback to localStorage
    }
}
