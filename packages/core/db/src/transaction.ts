import type { IDatabase } from './types'

export class TransactionError extends Error {
    public readonly rollbackSucceeded: boolean
    public readonly cause: Error

    constructor(originalError: Error, rollbackSucceeded: boolean) {
        super(`Transaction failed: ${originalError.message}`)
        this.name = 'TransactionError'
        this.cause = originalError
        this.rollbackSucceeded = rollbackSucceeded
    }
}

export async function withTransaction<T>(
    db: IDatabase,
    fn: (tx: IDatabase) => Promise<T>,
): Promise<T> {
    await db.execute('BEGIN')
    try {
        const result = await fn(db)
        await db.execute('COMMIT')
        return result
    } catch (error) {
        let rollbackSucceeded = true
        try {
            await db.execute('ROLLBACK')
        } catch {
            rollbackSucceeded = false
        }
        if (!rollbackSucceeded) {
            throw new TransactionError(error as Error, false)
        }
        throw error
    }
}
