import { db } from "@/lib/db";
import { WorkflowStudyDraftInput, SavedWorkflowStudy, WorkflowElement } from "./workflow-studies";
import { StakeholderType } from "./types";

function humanizeElement(element: WorkflowElement): string {
    return element.charAt(0).toUpperCase() + element.slice(1);
}

function objectiveToTitle(element: WorkflowElement, objective: string) {
    const text = objective.trim();
    if (!text) return `${humanizeElement(element)} Study Draft`;
    return text.length > 90 ? `${text.slice(0, 87)}...` : text;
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

export async function upsertWorkflowStudyInDB(input: WorkflowStudyDraftInput): Promise<SavedWorkflowStudy> {
    const now = new Date().toISOString();
    const title = objectiveToTitle(input.element, input.studyObjective);
    const phase = `Protocol Design - ${humanizeElement(input.element)}`;
    const population = input.element === "population" ? (input.detailA || "Population Draft") : `${humanizeElement(input.element)} Draft`;
    const id = input.studyId || `WF-${input.element.toUpperCase()}-${Date.now()}`;

    // Check if exists
    const existing = await db.query("SELECT created_at, status, lock_status, version, digital_signature FROM workflow_studies WHERE id = ?", [id]);
    const createdAt = existing.length > 0 ? (existing[0].created_at as string) : now;
    const currentStatus = existing.length > 0 ? (existing[0].status as SavedWorkflowStudy["status"]) : "draft";
    const currentLockStatus = existing.length > 0 ? (existing[0].lock_status as SavedWorkflowStudy["lockStatus"]) : "unlocked";
    const currentVersion = existing.length > 0 ? (existing[0].version as string) : "1.0.0";
    const currentSignature = existing.length > 0 ? (existing[0].digital_signature as string) : "";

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
        lockStatus: currentLockStatus,
        version: currentVersion,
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

    return savedStudy;
}
