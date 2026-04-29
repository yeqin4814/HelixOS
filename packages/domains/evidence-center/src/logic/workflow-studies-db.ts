import { db } from "@/lib/db";
import { SqlStudyRepository } from "@helix/core-db";
import { EvidenceStudy, StudyStatus, EvidenceStudyArtifact, SyncWorkflowWithEvidenceUseCase } from "@helix/core-domain";
import { WorkflowStudyDraftInput, SavedWorkflowStudy, WorkflowElement, convertSavedWorkflowToEvidenceStudy } from "./workflow-studies";
import { StakeholderType } from "./types";
import { checkLockStatus, checkVersion, incrementVersion } from "./optimistic-lock";

// Initialize repository
const studyRepo = new SqlStudyRepository(db);

function humanizeElement(element: WorkflowElement): string {
    return element.charAt(0).toUpperCase() + element.slice(1);
}

function objectiveToTitle(element: WorkflowElement, objective: string) {
    const text = objective.trim();
    if (!text) return `${humanizeElement(element)} Study Draft`;
    return text.length > 90 ? `${text.slice(0, 87)}...` : text;
}

export async function getWorkflowStudyByIdFromDB(id: string): Promise<SavedWorkflowStudy | null> {
    try {
        const rows = await db.query("SELECT * FROM workflow_studies WHERE id = ?", [id]);
        if (rows.length === 0) return null;
        const row = rows[0];
        return {
            id: row.id as string,
            title: row.title as string,
            status: row.status as SavedWorkflowStudy["status"],
            phase: row.phase as string,
            owner: row.owner as string,
            population: row.population as string,
            updatedAt: row.updated_at as string,
            createdAt: row.created_at as string,
            element: row.element as WorkflowElement,
            stakeholderMode: row.stakeholder_mode as StakeholderType,
            templateId: row.template_id as string,
            templateName: row.template_name as string,
            studyObjective: row.study_objective as string,
            researchQuestion: row.research_question as string,
            hypothesis: row.hypothesis as string,
            detailA: row.detail_a as string,
            detailB: row.detail_b as string,
            lockStatus: row.lock_status as SavedWorkflowStudy["lockStatus"],
            version: row.version as string,
            digitalSignature: row.digital_signature as string,
        };
    } catch (e) {
        return null;
    }
}

export async function getWorkflowStudiesFromDB(): Promise<SavedWorkflowStudy[]> {
    const rows = await db.query("SELECT * FROM workflow_studies ORDER BY updated_at DESC");
    return rows.map(row => ({
        id: row.id as string,
        title: row.title as string,
        status: row.status as SavedWorkflowStudy["status"],
        phase: row.phase as string,
        owner: row.owner as string,
        population: row.population as string,
        updatedAt: row.updated_at as string,
        createdAt: row.created_at as string,
        element: row.element as WorkflowElement,
        stakeholderMode: row.stakeholder_mode as StakeholderType,
        templateId: row.template_id as string,
        templateName: row.template_name as string,
        studyObjective: row.study_objective as string,
        researchQuestion: row.research_question as string,
        hypothesis: row.hypothesis as string,
        detailA: row.detail_a as string,
        detailB: row.detail_b as string,
        lockStatus: row.lock_status as SavedWorkflowStudy["lockStatus"],
        version: row.version as string,
        digitalSignature: row.digital_signature as string,
    }));
}

export async function upsertWorkflowStudyInDB(input: WorkflowStudyDraftInput, expectedVersion?: string): Promise<SavedWorkflowStudy> {
    const now = new Date().toISOString();
    const title = objectiveToTitle(input.element, input.studyObjective);
    const phase = `Protocol Design - ${humanizeElement(input.element)}`;
    const population = input.element === "population" ? (input.detailA || "Population Draft") : `${humanizeElement(input.element)} Draft`;
    const id = input.studyId || `WF-${input.element.toUpperCase()}-${Date.now()}`;

    // Check if exists
    const existing = await db.query("SELECT created_at, status, lock_status, version, digital_signature FROM workflow_studies WHERE id = ?", [id]);
    const createdAt = existing.length > 0 ? (existing[0].created_at as string) : now;
    const currentStatus = existing.length > 0 ? (existing[0].status as SavedWorkflowStudy["status"]) : "draft";
    const currentLockStatus: string = existing.length > 0 ? (existing[0].lock_status as string) || "unlocked" : "unlocked";
    const currentVersion = existing.length > 0 ? (existing[0].version as string) : "1.0.0";
    const currentSignature = existing.length > 0 ? (existing[0].digital_signature as string) : "";

    // Enforce lock status — reject writes to locked/frozen studies
    checkLockStatus(currentLockStatus);

    // Enforce optimistic concurrency if caller provided an expected version
    if (expectedVersion !== undefined) {
        checkVersion(currentVersion, expectedVersion);
    }

    // Auto-increment version on successful write
    const nextVersion = existing.length > 0 ? incrementVersion(currentVersion) : currentVersion;

    const savedStudy: SavedWorkflowStudy = {
        id,
        title,
        status: currentStatus,
        phase,
        owner: "Current User",
        population,
        updatedAt: now,
        createdAt,
        element: input.element,
        stakeholderMode: input.stakeholderMode,
        templateId: input.templateId,
        templateName: input.templateName || "Draft Template",
        studyObjective: input.studyObjective,
        researchQuestion: input.researchQuestion,
        hypothesis: input.hypothesis,
        detailA: input.detailA,
        detailB: input.detailB,
        lockStatus: currentLockStatus as SavedWorkflowStudy["lockStatus"],
        version: nextVersion,
        digitalSignature: currentSignature,
    };

    await db.execute(`
        INSERT INTO workflow_studies (
            id, title, status, phase, owner, population, element, stakeholder_mode, 
            template_id, template_name, study_objective, research_question, hypothesis, 
            detail_a, detail_b, created_at, updated_at, lock_status, version, digital_signature
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            title = excluded.title,
            status = excluded.status,
            phase = excluded.phase,
            population = excluded.population,
            element = excluded.element,
            stakeholder_mode = excluded.stakeholder_mode,
            template_id = excluded.template_id,
            template_name = excluded.template_name,
            study_objective = excluded.study_objective,
            research_question = excluded.research_question,
            hypothesis = excluded.hypothesis,
            detail_a = excluded.detail_a,
            detail_b = excluded.detail_b,
            updated_at = excluded.updated_at,
            lock_status = excluded.lock_status,
            version = excluded.version,
            digital_signature = excluded.digital_signature
    `, [
        savedStudy.id, savedStudy.title, savedStudy.status, savedStudy.phase, savedStudy.owner,
        savedStudy.population, savedStudy.element, savedStudy.stakeholderMode, savedStudy.templateId,
        savedStudy.templateName, savedStudy.studyObjective, savedStudy.researchQuestion,
        savedStudy.hypothesis, savedStudy.detailA, savedStudy.detailB, savedStudy.createdAt, savedStudy.updatedAt,
        savedStudy.lockStatus, savedStudy.version, savedStudy.digitalSignature
    ]);
    
    // --- Lifecycle Sync: Domain Use Case Orchestration ---
    try {
        const syncUseCase = new SyncWorkflowWithEvidenceUseCase(studyRepo);
        await syncUseCase.execute({
            id: savedStudy.id,
            title: savedStudy.title,
            studyObjective: savedStudy.studyObjective,
            researchQuestion: savedStudy.researchQuestion,
            hypothesis: savedStudy.hypothesis,
            detailA: savedStudy.detailA,
            detailB: savedStudy.detailB,
            element: savedStudy.element,
            templateName: savedStudy.templateName,
            owner: savedStudy.owner
        });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[SYNC] Failed to synchronize EvidenceStudy via Use Case:", message);
    }

    return savedStudy;
}

/**
 * Unified Evidence Study DB methods (Ported to Repository)
 */

export async function getEvidenceStudiesFromDB(): Promise<EvidenceStudy[]> {
    try {
        const list = await studyRepo.listStudies();

        if (list.length === 0) {
            // Auto-migrate/convert old studies for UI continuity
            const oldStudies = await getWorkflowStudiesFromDB();
            return oldStudies.map(convertSavedWorkflowToEvidenceStudy);
        }
        return list;
    } catch (e) {
        // Table might not exist yet
        return [];
    }
}

export async function getEvidenceStudyByIdFromDB(id: string): Promise<EvidenceStudy | null> {
    try {
        return await studyRepo.getStudyById(id);
    } catch (e) {
        return null;
    }
}

export async function upsertEvidenceStudyInDB(study: EvidenceStudy): Promise<EvidenceStudy> {
    return await studyRepo.saveStudy(study);
}
