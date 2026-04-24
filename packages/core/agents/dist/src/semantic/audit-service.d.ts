import { OperationalAuditLog } from "@/lib/domain/semantic-types";
/**
 * AuditService — Ensuring immutability and traceability for Helios agents.
 */
export declare class AuditService {
    /**
     * Records an operational audit log with an immutable chain hash.
     */
    logAction(log: Omit<OperationalAuditLog, "id" | "timestamp" | "auditTrail">): Promise<OperationalAuditLog>;
}
export declare const auditService: AuditService;
//# sourceMappingURL=audit-service.d.ts.map