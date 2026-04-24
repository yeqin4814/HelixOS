import { OperationalAuditLog } from "../domain/semantic-types";
/**
 * Autonomous Compliance & Integrity Monitor (ACIM) Service
 *
 * Ensures clinical data integrity through cryptographic hashing,
 * immutable audit logging, and narrative verification for
 * regulatory compliance (FDA 21 CFR Part 11).
 */
export declare class ACIMService {
    /**
     * Signs a clinical narrative to ensure its integrity.
     */
    signNarrative(agentId: string, content: string): Promise<{
        signature: string;
        auditId: string;
    }>;
    /**
     * Verifies the integrity of a narrative against its original signature.
     */
    verifyIntegrity(signature: string): Promise<{
        verified: boolean;
        auditLog?: OperationalAuditLog;
    }>;
}
export declare const acimService: ACIMService;
//# sourceMappingURL=acim-service.d.ts.map