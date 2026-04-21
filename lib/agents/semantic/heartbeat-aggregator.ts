import { db } from "../../db";
import { MemoryFragment, OperationalAuditLog } from "../../domain/semantic-types";
import crypto from "crypto";


/**
 * HeartbeatAggregator — Batches high-frequency agent writes to SQLite.
 * 
 * Prevents write-lock contention by debouncing and batching MemoryFragments
 * and AuditLogs into multi-row transactions.
 */
class HeartbeatAggregator {
    private memoryQueue: MemoryFragment[] = [];
    private auditQueue: OperationalAuditLog[] = [];
    private flushInterval: NodeJS.Timeout | null = null;
    private readonly BATCH_SIZE = 50;
    private readonly FLUSH_DELAY_MS = 2000; // 2 seconds

    constructor() {
        if (typeof window === "undefined") {
            // Only start the interval on the server-side if this is a singleton
            this.startFlushInterval();
        }
    }

    private startFlushInterval() {
        if (this.flushInterval) return;
        this.flushInterval = setInterval(() => this.flush(), this.FLUSH_DELAY_MS);
    }

    public async addMemory(fragment: MemoryFragment) {
        this.memoryQueue.push(fragment);
        if (this.memoryQueue.length >= this.BATCH_SIZE) {
            await this.flush();
        }
    }

    public async addAuditLog(log: OperationalAuditLog) {
        this.auditQueue.push(log);
        if (this.auditQueue.length >= this.BATCH_SIZE) {
            await this.flush();
        }
    }

    public async flush() {
        if (this.memoryQueue.length === 0 && this.auditQueue.length === 0) return;

        const memoriesToFlush = [...this.memoryQueue];
        const auditsToFlush = [...this.auditQueue];

        this.memoryQueue = [];
        this.auditQueue = [];

        try {
            const batchOperations: { sql: string; args: any[] }[] = [];

            // Batch memories
            for (const fragment of memoriesToFlush) {
                batchOperations.push({
                    sql: `INSERT INTO memory_fragments (id, tier, session_id, agent_id, content, score, fact_check_status)
                          VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    args: [
                        fragment.id || crypto.randomUUID(),
                        fragment.tier,
                        fragment.sessionId || null,
                        fragment.agentId,
                        fragment.content,
                        fragment.score || 1.0,
                        fragment.factCheckStatus || 'Unverified'
                    ]
                });
            }

            // Batch audits
            for (const log of auditsToFlush) {
                batchOperations.push({
                    sql: `INSERT INTO easl_audit_logs (id, requestor_id, action, decisions, timing, audit_trail_hash)
                          VALUES (?, ?, ?, ?, ?, ?)`,
                    args: [
                        log.id || crypto.randomUUID(),
                        log.requestorId,
                        log.action,
                        JSON.stringify(log.decisions || []),
                        log.timing || 0,
                        log.auditTrail || null
                    ]
                });
            }

            if (batchOperations.length > 0) {
                console.log(`[Heartbeat] Flushing batch of ${batchOperations.length} operations...`);
                await db.batch(batchOperations);
            }
        } catch (error) {
            console.error("[Heartbeat] Batch flush failed, returning to queue:", error);
            // Prepend failed items back to the queue
            this.memoryQueue = [...memoriesToFlush, ...this.memoryQueue];
            this.auditQueue = [...auditsToFlush, ...this.auditQueue];
        }
    }
}

// Export a singleton instance
export const heartbeatAggregator = new HeartbeatAggregator();
