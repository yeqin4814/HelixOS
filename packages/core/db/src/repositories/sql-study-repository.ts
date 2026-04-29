import { IDatabase } from "../types";
import { IStudyRepository } from "@helix/core-domain";
import { EvidenceStudy, StudyStatus } from "@helix/core-domain";

/**
 * SQL Study Repository Implementation
 * 
 * Concrete adapter for persistence using the project's IDatabase abstraction.
 */
export class SqlStudyRepository implements IStudyRepository {
    constructor(private db: IDatabase) {}

    async listStudies(): Promise<EvidenceStudy[]> {
        const rows = await this.db.query("SELECT * FROM evidence_studies ORDER BY updated_at DESC");
        return rows.map(row => this.mapToEntity(row));
    }

    async getStudyById(id: string): Promise<EvidenceStudy | null> {
        const rows = await this.db.query("SELECT * FROM evidence_studies WHERE id = ?", [id]);
        if (rows.length === 0) return null;
        return this.mapToEntity(rows[0]);
    }

    async saveStudy(study: EvidenceStudy): Promise<EvidenceStudy> {
        const now = new Date().toISOString();
        study.updatedAt = now;

        await this.db.execute(`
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

    async deleteStudy(id: string): Promise<boolean> {
        const result = await this.db.execute("DELETE FROM evidence_studies WHERE id = ?", [id]);
        return (result.changes ?? 0) > 0;
    }

    private mapToEntity(row: any): EvidenceStudy {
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
    }
}
