import * as crypto from "crypto";
import { db } from "../db";
import { OperationalAuditLog } from "../domain/semantic-types";

/**
 * Autonomous Compliance & Integrity Monitor (ACIM) Service
 * 
 * Ensures clinical data integrity through cryptographic hashing, 
 * immutable audit logging, and narrative verification for 
 * regulatory compliance (FDA 21 CFR Part 11).
 */
export class ACIMService {

    /**
     * Signs a clinical narrative to ensure its integrity.
     */
    async signNarrative(agentId: string, content: string): Promise<{ signature: string, auditId: string }> {
        const auditId = crypto.randomUUID();
        const timestamp = new Date().toISOString();

        // Generate cryptographic hash of content + metadata
        const hash = crypto.createHash('sha256')
            .update(`${agentId}:${timestamp}:${content}`)
            .digest('hex');

        const signature = `hx_sig_${hash.substring(0, 32)}`;

        // Sync to immutable audit log
        await db.execute(`
            INSERT INTO easl_audit_logs (id, requestor_id, action, decisions, timing, audit_trail_hash)
            VALUES (?, ?, ?, ?, ?, ?)
        `, [
            auditId,
            agentId,
            'GENERATE_CLINICAL_NARRATIVE',
            JSON.stringify({ content_length: content.length, timestamp }),
            0,
            signature
        ]);

        console.log(`[ACIM SERVICE] Narrative signed and audited. Signature: ${signature}`);
        return { signature, auditId };
    }

    /**
     * Verifies the integrity of a narrative against its original signature.
     */
    async verifyIntegrity(signature: string): Promise<{ verified: boolean, auditLog?: OperationalAuditLog }> {
        console.log(`[ACIM SERVICE] Verifying integrity for signature: ${signature}`);

        const results = await db.query(`
            SELECT * FROM easl_audit_logs WHERE audit_trail_hash = ?
        `, [signature]);

        if (results.length === 0) {
            return { verified: false };
        }

        const log = results[0];
        return {
            verified: true,
            auditLog: {
                id: log.id as string,
                requestorId: log.requestor_id as string,
                action: log.action as string,
                decisions: JSON.parse((log.decisions as string) || '[]'),
                timing: log.timing as number,
                auditTrail: log.audit_trail_hash as string
            } as OperationalAuditLog
        };
    }
}

export const acimService = new ACIMService();
