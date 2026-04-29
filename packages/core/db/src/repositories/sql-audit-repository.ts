import { IDatabase } from "../types";
import { IAuditRepository, OperationalAuditLog } from "@helix/core-domain";

/**
 * SQL Audit Repository Implementation
 * 
 * Concrete adapter for persistence of operational audit logs using easl_audit_logs table.
 */
export class SqlAuditRepository implements IAuditRepository {
    constructor(private db: IDatabase) {}

    async log(entry: OperationalAuditLog): Promise<void> {
        await this.db.execute(`
            INSERT INTO easl_audit_logs (id, requestor_id, action, decisions, timing, audit_trail_hash, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [
            entry.id,
            entry.requestorId,
            entry.action,
            JSON.stringify(entry.decisions),
            entry.timing,
            entry.auditTrail,
            entry.timestamp.toISOString()
        ]);
    }

    async findByTrailHash(hash: string): Promise<OperationalAuditLog | null> {
        const rows = await this.db.query(`
            SELECT * FROM easl_audit_logs WHERE audit_trail_hash = ?
        `, [hash]);

        if (rows.length === 0) return null;
        return this.mapToEntity(rows[0]);
    }

    private mapToEntity(row: any): OperationalAuditLog {
        return {
            id: row.id as string,
            requestorId: row.requestor_id as string,
            action: row.action as string,
            decisions: JSON.parse((row.decisions as string) || "[]"),
            timing: row.timing as number,
            auditTrail: row.audit_trail_hash as string,
            timestamp: new Date(row.created_at as string || Date.now())
        };
    }
}
