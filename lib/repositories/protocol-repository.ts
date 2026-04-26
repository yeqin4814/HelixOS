import { db } from "../db";
import { ProtocolState, ProtocolVersion } from "../stores/protocol-store";

export interface ProtocolEntity {
    id: string;
    title: string;
    description: string | null;
    population: string | null;
    intervention: string | null;
    comparison: string | null;
    outcome: string | null;
    status: string;
    study_type: string | null;
    methodology: string | null;
    irb_review_level: string | null;
    quality_score: number;
    refinement_count: number;
    rationale: string | null;
    last_saved: string;
    created_at: string;
    updated_at: string;
}

export class ProtocolRepository {
    static async findAll(): Promise<ProtocolEntity[]> {
        const rows = await db.query("SELECT * FROM protocols ORDER BY updated_at DESC");
        return rows as any;
    }

    static async findById(id: string): Promise<ProtocolEntity | null> {
        const rows = await db.query("SELECT * FROM protocols WHERE id = ?", [id]);
        return rows.length > 0 ? (rows[0] as any) : null;
    }

    static async upsert(protocol: Partial<ProtocolState>): Promise<void> {
        const now = new Date().toISOString();
        const existing = await this.findById(protocol.id!);

        if (existing) {
            const params = [
                protocol.title ?? existing.title,
                protocol.description ?? existing.description,
                protocol.pico?.population ?? existing.population,
                protocol.pico?.intervention ?? existing.intervention,
                protocol.pico?.comparison ?? existing.comparison,
                protocol.pico?.outcome ?? existing.outcome,
                protocol.status ?? existing.status,
                protocol.studyType ?? existing.study_type,
                protocol.methodology ?? existing.methodology,
                protocol.irbReviewLevel ?? existing.irb_review_level,
                protocol.qualityScore ?? existing.quality_score,
                protocol.refinementCount ?? existing.refinement_count,
                protocol.rationale ?? existing.rationale,
                now,
                now,
                protocol.id
            ].map(v => v === undefined ? null : v);
            
            await db.execute(
                `UPDATE protocols SET 
                    title = ?, description = ?, population = ?, intervention = ?, 
                    comparison = ?, outcome = ?, status = ?, study_type = ?, 
                    methodology = ?, irb_review_level = ?, quality_score = ?, 
                    refinement_count = ?, rationale = ?, last_saved = ?, updated_at = ?
                WHERE id = ?`,
                params
            );
        } else {
            const params = [
                protocol.id,
                protocol.title ?? "Untitled Protocol",
                protocol.description ?? "",
                protocol.pico?.population ?? "",
                protocol.pico?.intervention ?? "",
                protocol.pico?.comparison ?? "",
                protocol.pico?.outcome ?? "",
                protocol.status ?? "draft",
                protocol.studyType ?? "interventional",
                protocol.methodology ?? "RCT",
                protocol.irbReviewLevel ?? "expedited",
                protocol.qualityScore ?? 0,
                protocol.refinementCount ?? 0,
                protocol.rationale ?? "",
                now,
                now,
                now
            ].map(v => v === undefined ? null : v);

            await db.execute(
                `INSERT INTO protocols (
                    id, title, description, population, intervention, 
                    comparison, outcome, status, study_type, methodology, 
                    irb_review_level, quality_score, refinement_count, rationale,
                    last_saved, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                params
            );
        }
    }

    static async createVersion(version: ProtocolVersion, protocolId: string): Promise<void> {
        await db.execute(
            `INSERT INTO protocol_versions (
                id, protocol_id, author_id, author_name, author_type, 
                rationale, content_snapshot, timestamp
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                version.id,
                protocolId,
                version.author?.id ?? 'unknown',
                version.author?.name ?? 'Unknown Author',
                version.author?.type ?? 'human',
                version.rationale ?? '',
                JSON.stringify({
                    title: version.title,
                    description: version.description,
                    pico: version.pico,
                    status: version.status
                }),
                version.timestamp || new Date().toISOString()
            ].map(v => v === undefined ? null : v)
        );
    }

    static async findVersions(protocolId: string): Promise<any[]> {
        const rows = await db.query(
            "SELECT * FROM protocol_versions WHERE protocol_id = ? ORDER BY timestamp DESC",
            [protocolId]
        );
        return rows.map(r => ({
            ...r,
            content_snapshot: JSON.parse((r as any).content_snapshot)
        }));
    }

    static async delete(id: string): Promise<void> {
        await db.execute("DELETE FROM protocols WHERE id = ?", [id]);
        await db.execute("DELETE FROM protocol_versions WHERE protocol_id = ?", [id]);
        await db.execute("DELETE FROM protocol_artifacts WHERE protocol_id = ?", [id]);
    }
}
