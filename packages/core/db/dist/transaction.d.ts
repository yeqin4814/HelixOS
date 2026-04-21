import type { IDatabase } from './types';
export declare class TransactionError extends Error {
    readonly rollbackSucceeded: boolean;
    readonly cause: Error;
    constructor(originalError: Error, rollbackSucceeded: boolean);
}
export declare function withTransaction<T>(db: IDatabase, fn: (tx: IDatabase) => Promise<T>): Promise<T>;
//# sourceMappingURL=transaction.d.ts.map