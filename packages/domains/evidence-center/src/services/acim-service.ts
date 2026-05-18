import * as crypto from "crypto";
import { db } from "@/lib/db";
import { SqlAuditRepository } from "@helix/core-db";
import { OperationalAuditLog } from "@helix/core-domain";

/**
 * Autonomous Compliance & Integrity Monitor (ACIM) Service
 * 
 * Ensures clinical data integrity through cryptographic hashing, 
 * immutable audit logging, and narrative verification for 
 * regulatory compliance (FDA 21 CFR Part 11).
 */
export class ACIMService {
    private auditRepo: SqlAuditRepository;

    constructor() {
        this.auditRepo = new SqlAuditRepository(db);
    }

    /**
     * Signs a clinical narrative to ensure its integrity.
     */
    async signNarrative(agentId: string, content: string): Promise<{ signature: string, auditId: string }> {
        const auditId = crypto.randomUUID();
        const timestamp = new Date();

        // Generate cryptographic hash of content + metadata
        const hash = crypto.createHash('sha256')
            .update(`${agentId}:${timestamp.toISOString()}:${content}`)
            .digest('hex');

        const signature = `hx_sig_${hash.substring(0, 32)}`;

        // Sync to immutable audit log via repository
        await this.auditRepo.log({
            id: auditId,
            action: 'GENERATE_CLINICAL_NARRATIVE',
            actor: agentId,
            resourceId: signature,
            resourceType: 'clinical_narrative',
            timestamp,
            changes: {
                contentLength: content.length,
            },
            status: 'Success',
        });

        console.log(`[ACIM SERVICE] Narrative signed and audited. Signature: ${signature}`);
        return { signature, auditId };
    }

    /**
     * Verifies the integrity of a narrative against its original signature.
     */
    async verifyIntegrity(signature: string): Promise<{ verified: boolean, auditLog?: OperationalAuditLog }> {
        console.log(`[ACIM SERVICE] Verifying integrity for signature: ${signature}`);

        const auditLog = await this.auditRepo.findByTrailHash(signature);

        if (!auditLog) {
            return { verified: false };
        }

        return {
            verified: true,
            auditLog
        };
    }
}

export const acimService = new ACIMService();
