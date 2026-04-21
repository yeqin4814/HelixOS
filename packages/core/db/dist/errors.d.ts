export type DatabaseErrorCode = 'CONNECTION_FAILED' | 'QUERY_FAILED' | 'CONSTRAINT_VIOLATION' | 'TABLE_NOT_FOUND' | 'BUSY' | 'UNKNOWN';
export declare class DatabaseError extends Error {
    readonly code: DatabaseErrorCode;
    readonly originalError?: Error | undefined;
    readonly query?: string | undefined;
    constructor(message: string, code: DatabaseErrorCode, originalError?: Error | undefined, query?: string | undefined);
    get isRetryable(): boolean;
}
export declare function classifyDatabaseError(error: unknown): DatabaseErrorCode;
//# sourceMappingURL=errors.d.ts.map