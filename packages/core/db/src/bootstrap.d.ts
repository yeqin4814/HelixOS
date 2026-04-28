import { IDatabase } from "./types";
/**
 * Ensures all HelixOS tables exist and are up to date.
 * Optimized for production:
 * 1. Uses a process-level flag to avoid redundant checks on warm starts.
 * 2. Batches DDL statements to minimize RTT (Round Trip Time) with remote DBs.
 */
export declare function ensureFullSchema(db: IDatabase): Promise<void>;
/**
 * Alias for ensureFullSchema for backward compatibility.
 */
export declare function ensureResearchSchema(db: IDatabase): Promise<void>;
//# sourceMappingURL=bootstrap.d.ts.map