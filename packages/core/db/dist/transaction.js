export class TransactionError extends Error {
    constructor(originalError, rollbackSucceeded) {
        super(`Transaction failed: ${originalError.message}`);
        this.name = 'TransactionError';
        this.cause = originalError;
        this.rollbackSucceeded = rollbackSucceeded;
    }
}
export async function withTransaction(db, fn) {
    await db.execute('BEGIN');
    try {
        const result = await fn(db);
        await db.execute('COMMIT');
        return result;
    }
    catch (error) {
        let rollbackSucceeded = true;
        try {
            await db.execute('ROLLBACK');
        }
        catch (_a) {
            rollbackSucceeded = false;
        }
        if (!rollbackSucceeded) {
            throw new TransactionError(error, false);
        }
        throw error;
    }
}
//# sourceMappingURL=transaction.js.map