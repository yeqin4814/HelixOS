import { describe, it, expect, vi } from 'vitest'
import type { IDatabase } from '../../../lib/db/types'
import { withTransaction, TransactionError } from '../../../lib/db/transaction'

function createMockTxDB() {
    const calls: string[] = []
    const mockDB: IDatabase = {
        execute: vi.fn(async (sql: string) => { calls.push(sql); return { changes: 0 } }),
        query: vi.fn(async () => []),
        batch: vi.fn(async () => []),
    }
    return { mockDB, calls }
}

describe('withTransaction', () => {
    it('commits on success (BEGIN, fn, COMMIT executed in order)', async () => {
        const { mockDB, calls } = createMockTxDB()
        await withTransaction(mockDB, async (tx) => {
            await tx.execute('INSERT INTO foo VALUES (1)')
        })
        expect(calls).toEqual(['BEGIN', 'INSERT INTO foo VALUES (1)', 'COMMIT'])
    })

    it('rolls back on error (BEGIN, fn throws, ROLLBACK)', async () => {
        const { mockDB, calls } = createMockTxDB()
        await expect(
            withTransaction(mockDB, async () => { throw new Error('fail') })
        ).rejects.toThrow()
        expect(calls).toEqual(['BEGIN', 'ROLLBACK'])
    })

    it('re-throws original error after rollback', async () => {
        const { mockDB } = createMockTxDB()
        const original = new Error('original error')
        await expect(
            withTransaction(mockDB, async () => { throw original })
        ).rejects.toThrow(original)
    })

    it('returns fn result on success', async () => {
        const { mockDB } = createMockTxDB()
        const result = await withTransaction(mockDB, async () => 42)
        expect(result).toBe(42)
    })
})

describe('TransactionError', () => {
    it('wraps original error', () => {
        const cause = new Error('boom')
        const txErr = new TransactionError(cause, true)
        expect(txErr.cause).toBe(cause)
        expect(txErr.message).toContain('boom')
    })

    it('rollbackSucceeded is true when rollback works', () => {
        const txErr = new TransactionError(new Error('x'), true)
        expect(txErr.rollbackSucceeded).toBe(true)
    })

    it('rollbackSucceeded is false when rollback fails too', async () => {
        const { mockDB } = createMockTxDB()
        const rollbackError = new Error('rollback failed')
        let callCount = 0
        ;(mockDB.execute as any).mockImplementation(async (sql: string) => {
            callCount++
            if (callCount === 1) return { changes: 0 } // BEGIN
            if (callCount === 2) return { changes: 0 } // ROLLBACK - but we want it to fail
            return { changes: 0 }
        })
        // Override to make rollback fail
        ;(mockDB.execute as any).mockImplementation(async (sql: string) => {
            if (sql === 'ROLLBACK') throw rollbackError
            return { changes: 0 }
        })

        try {
            await withTransaction(mockDB, async () => { throw new Error('fn error') })
            expect.unreachable('should have thrown')
        } catch (e) {
            expect(e).toBeInstanceOf(TransactionError)
            expect((e as TransactionError).rollbackSucceeded).toBe(false)
        }
    })
})
