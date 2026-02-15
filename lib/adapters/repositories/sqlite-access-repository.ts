import { IAccessRepository } from "../../domain/ports/access-repository"
import { AccessRequestEntity, AccessRequestProps } from "../../domain/entities/access-request"
import { db } from "@/lib/db"

export class SQLiteAccessRepository implements IAccessRepository {
    async save(request: AccessRequestEntity): Promise<void> {
        const props = request.toJSON();
        await db.execute(`
            INSERT INTO access_requests (id, asset_id, asset_name, requester, status, justification, reasoning, timestamp, issue_id, risk_score, approved_duration)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            props.id,
            props.assetId,
            props.assetName,
            props.requesterName,
            props.status,
            props.planOfUse,
            JSON.stringify(props.reasoning),
            props.timestamp,
            props.issueId || null,
            props.riskScore,
            props.approvedDuration || null
        ]);
    }

    async update(request: AccessRequestEntity): Promise<void> {
        const props = request.toJSON();
        await db.execute(`
            UPDATE access_requests 
            SET status = ?, reasoning = ?, issue_id = ?, risk_score = ?, approved_duration = ?
            WHERE id = ?
        `, [
            props.status,
            JSON.stringify(props.reasoning),
            props.issueId || null,
            props.riskScore,
            props.approvedDuration || null,
            props.id
        ]);
    }

    async findById(id: string): Promise<AccessRequestEntity | null> {
        const rows = await db.query("SELECT * FROM access_requests WHERE id = ?", [id]);
        if (rows.length === 0) return null;

        const row = rows[0] as any;
        return new AccessRequestEntity({
            id: row.id,
            assetId: row.asset_id,
            assetName: row.asset_name,
            requesterName: row.requester,
            planOfUse: row.justification,
            status: row.status as any,
            reasoning: JSON.parse(row.reasoning),
            timestamp: row.timestamp,
            issueId: row.issue_id,
            riskScore: row.risk_score,
            approvedDuration: row.approved_duration,
            userRole: ""
        });
    }

    async findAll(): Promise<any[]> {
        const rows = await db.query("SELECT * FROM access_requests ORDER BY timestamp DESC");
        return rows.map((row: any) => ({
            id: row.id,
            assetId: row.asset_id,
            assetName: row.asset_name,
            requesterName: row.requester,
            requester: row.requester, // Legacy compatibility
            status: row.status,
            justification: row.justification, // Legacy compatibility
            planOfUse: row.justification,
            reasoning: JSON.parse(row.reasoning),
            timestamp: row.timestamp,
            issueId: row.issue_id,
            riskScore: row.risk_score || 0,
            approvedDuration: row.approved_duration || null,
            userRole: ""
        }));
    }
}
