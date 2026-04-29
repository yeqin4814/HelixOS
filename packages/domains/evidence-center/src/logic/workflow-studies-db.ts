import { db } from "@/lib/db";
import { WorkflowStudyDraftInput, SavedWorkflowStudy, WorkflowElement, convertSavedWorkflowToEvidenceStudy } from "./workflow-studies";
import { StakeholderType, EvidenceStudy, StudyStatus, EvidenceStudyArtifact } from "./types";
import { checkLockStatus, checkVersion, incrementVersion } from "./optimistic-lock";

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
    
    // --- Lifecycle Sync: Core Integration ---
    try {
        // Find or create the corresponding EvidenceStudy
        const existingEvidence = await getEvidenceStudyByIdFromDB(savedStudy.id);
        
        let evidenceStudy: EvidenceStudy;
        if (existingEvidence) {
            evidenceStudy = existingEvidence;
            evidenceStudy.title = savedStudy.title;
        } else {
            // New study creation flow from workflow
            evidenceStudy = convertSavedWorkflowToEvidenceStudy(savedStudy);
        }

        // Add or Update PICO Artifact
        const picoArtifactId = `pico-${savedStudy.id}`;
        const picoArtifact: EvidenceStudyArtifact = {
            id: picoArtifactId,
            type: "pico",
            title: `PICO Spec: ${humanizeElement(input.element)}`,
            uri: `internal://evidence/pico/${savedStudy.id}`,
            source: "manual",
            metadata: {
                element: input.element,
                objective: savedStudy.studyObjective,
                question: savedStudy.researchQuestion,
                hypothesis: savedStudy.hypothesis,
                design: { a: savedStudy.detailA, b: savedStudy.detailB },
                template: savedStudy.templateName
            }
        };

        const existingPicoIdx = evidenceStudy.artifacts.findIndex(a => a.id === picoArtifactId || a.type === "pico");
        if (existingPicoIdx >= 0) {
            evidenceStudy.artifacts[existingPicoIdx] = picoArtifact;
        } else {
            evidenceStudy.artifacts.push(picoArtifact);
        }

        // Mark gate check 'pico' as completed if requirements met
        if (evidenceStudy.gateChecks.intake) {
            const hasObjective = savedStudy.studyObjective.length > 20;
            const hasCriteria = savedStudy.detailA.length > 10;
            
            if (hasObjective && hasCriteria) {
                if (!evidenceStudy.gateChecks.intake.completedChecks.includes("pico")) {
                    evidenceStudy.gateChecks.intake.completedChecks.push("pico");
                }
                
                // Auto-advance stage if Intake is fully cleared
                const missing = evidenceStudy.gateChecks.intake.requiredArtifacts.filter(art => !evidenceStudy.gateChecks.intake!.completedChecks.includes(art));
                if (missing.length === 0 && evidenceStudy.stage === "intake") {
                    evidenceStudy.stage = "feasibility";
                    evidenceStudy.stageStatus = "in_progress";
                }
            }
        }

        await upsertEvidenceStudyInDB(evidenceStudy);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("[SYNC] Failed to synchronize EvidenceStudy with Workflow update:", message);
    }

    return savedStudy;
}

/**
 * Unified Evidence Study DB methods
 */

export async function getEvidenceStudiesFromDB(): Promise<EvidenceStudy[]> {
    try {
        const rows = await db.query("SELECT * FROM evidence_studies ORDER BY updated_at DESC");
        const list = rows.map(row => ({
            id: row.id as string,
            title: row.title as string,
            description: row.description as string,
            origin: row.origin as EvidenceStudy["origin"],
            linkedProtocolId: row.linked_protocol_id as string,
            status: row.status as StudyStatus,
            stage: row.stage as EvidenceStudy["stage"],
            stageStatus: row.stage_status as EvidenceStudy["stageStatus"],
            owner: row.owner as string,
            updatedAt: row.updated_at as string,
            createdAt: row.created_at as string,
            artifacts: JSON.parse(row.artifacts as string || "[]"),
            gateChecks: JSON.parse(row.gate_checks as string || "{}"),
            provenance: JSON.parse(row.provenance as string || "{}"),
            pushback: {
                eligible: Boolean(row.pushback_eligible),
                lastImportedAt: row.last_imported_at as string,
                lastPushedAt: row.last_pushed_at as string,
            }
        }));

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
        const rows = await db.query("SELECT * FROM evidence_studies WHERE id = ?", [id]);
        if (rows.length === 0) return null;
        const row = rows[0];
        return {
            id: row.id as string,
            title: row.title as string,
            description: row.description as string,
            origin: row.origin as EvidenceStudy["origin"],
            linkedProtocolId: row.linked_protocol_id as string,
            status: row.status as StudyStatus,
            stage: row.stage as EvidenceStudy["stage"],
            stageStatus: row.stage_status as EvidenceStudy["stageStatus"],
            owner: row.owner as string,
            updatedAt: row.updated_at as string,
            createdAt: row.created_at as string,
            artifacts: JSON.parse(row.artifacts as string || "[]"),
            gateChecks: JSON.parse(row.gate_checks as string || "{}"),
            provenance: JSON.parse(row.provenance as string || "{}"),
            pushback: {
                eligible: Boolean(row.pushback_eligible),
                lastImportedAt: row.last_imported_at as string,
                lastPushedAt: row.last_pushed_at as string,
            }
        };
    } catch (e) {
        return null;
    }
}

export async function upsertEvidenceStudyInDB(study: EvidenceStudy): Promise<EvidenceStudy> {
    const now = new Date().toISOString();
    study.updatedAt = now;

    await db.execute(`
        INSERT INTO evidence_studies (
            id, title, description, origin, linked_protocol_id, status, stage, stage_status, 
            owner, created_at, updated_at, artifacts, gate_checks, provenance, 
            pushback_eligible, last_imported_at, last_pushed_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            title = excluded.title,
            description = excluded.description,
            status = excluded.status,
            stage = excluded.stage,
            stage_status = excluded.stage_status,
            updated_at = excluded.updated_at,
            artifacts = excluded.artifacts,
            gate_checks = excluded.gate_checks,
            provenance = excluded.provenance,
            pushback_eligible = excluded.pushback_eligible,
            last_pushed_at = excluded.last_pushed_at
    `, [
        study.id, study.title, study.description, study.origin, study.linkedProtocolId || null,
        study.status, study.stage, study.stageStatus, study.owner, study.createdAt, study.updatedAt,
        JSON.stringify(study.artifacts), JSON.stringify(study.gateChecks), JSON.stringify(study.provenance),
        study.pushback.eligible ? 1 : 0, study.pushback.lastImportedAt || null, study.pushback.lastPushedAt || null
    ]);

    return study;
}
