import { heartbeatAggregator } from "./heartbeat-aggregator";
import { OperationalAuditLog } from "../../domain/semantic-types";
import crypto from "crypto";

/**
 * AuditService — Ensuring immutability and traceability for Helios agents.
 */
export class AuditService {
    
    /**
     * Records an operational audit log with an immutable chain hash.
     */
    public async logAction(log: Omit<OperationalAuditLog, "id" | "timestamp" | "auditTrail">) {
        const id = crypto.randomUUID();
        
        // Simple chain-of-trust hashing placeholder
        // In production, this would hash the previous log's hash + current content
        const contentToHash = `${log.requestorId}-${log.action}-${JSON.stringify(log.decisions)}`;
        const auditTrail = crypto.createHash('sha256').update(contentToHash).digest('hex');

        const fullLog: OperationalAuditLog = {
            ...log,
            id,
            timestamp: new Date(),
            auditTrail
        };

        // Hand off to batcher
        await heartbeatAggregator.addAuditLog(fullLog);
        
        return fullLog;
    }
}

export const auditService = new AuditService();
