import { MemoryFragment, OperationalAuditLog } from "@/lib/domain/semantic-types";
/**
 * HeartbeatAggregator — Batches high-frequency agent writes to SQLite.
 *
 * Prevents write-lock contention by debouncing and batching MemoryFragments
 * and AuditLogs into multi-row transactions.
 */
declare class HeartbeatAggregator {
    private memoryQueue;
    private auditQueue;
    private flushInterval;
    private readonly BATCH_SIZE;
    private readonly FLUSH_DELAY_MS;
    constructor();
    private startFlushInterval;
    addMemory(fragment: MemoryFragment): Promise<void>;
    addAuditLog(log: OperationalAuditLog): Promise<void>;
    flush(): Promise<void>;
}
export declare const heartbeatAggregator: HeartbeatAggregator;
export {};
//# sourceMappingURL=heartbeat-aggregator.d.ts.map