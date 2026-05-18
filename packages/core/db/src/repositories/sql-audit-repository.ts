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
        const serializedPayload = JSON.stringify({
            resourceType: entry.resourceType,
            changes: entry.changes ?? {},
            status: entry.status,
            errorMessage: entry.errorMessage,
        });

        await this.db.execute(`
            INSERT INTO easl_audit_logs (id, requestor_id, action, decisions, timing, audit_trail_hash, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [
            entry.id,
            entry.actor,
            entry.action,
            serializedPayload,
            0,
            entry.resourceId,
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
        const payload = this.parsePayload(row.decisions);

        return {
            id: row.id as string,
            action: row.action as string,
            actor: row.requestor_id as string,
            resourceId: (row.audit_trail_hash as string) || (row.id as string),
            resourceType: payload.resourceType,
            timestamp: new Date((row.timestamp as string) || Date.now()),
            changes: payload.changes,
            status: payload.status,
            errorMessage: payload.errorMessage,
        };
    }

    private parsePayload(serializedPayload: unknown): {
        resourceType: string;
        changes?: Record<string, unknown>;
        status: OperationalAuditLog['status'];
        errorMessage?: string;
    } {
        if (typeof serializedPayload !== 'string' || serializedPayload.trim() === '') {
            return {
                resourceType: 'unknown',
                status: 'Success',
            };
        }

        try {
            const parsed = JSON.parse(serializedPayload) as {
                resourceType?: string;
                changes?: Record<string, unknown>;
                status?: OperationalAuditLog['status'];
                errorMessage?: string;
            };

            return {
                resourceType: parsed.resourceType ?? 'unknown',
                changes: parsed.changes,
                status: parsed.status ?? 'Success',
                errorMessage: parsed.errorMessage,
            };
        } catch {
            return {
                resourceType: 'legacy',
                changes: { decisions: serializedPayload },
                status: 'Success',
            };
        }
    }
}
