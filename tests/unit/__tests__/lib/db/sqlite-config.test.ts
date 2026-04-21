import { describe, it, expect, vi } from 'vitest'
import type { IDatabase } from '@/lib/db/types'
import {
    applySQLiteConfig,
    getSQLiteStatus,
    DEFAULT_SQLITE_CONFIG,
    type SQLiteConfig,
} from '@/lib/db/sqlite-config'

function createMockConfigDB() {
    const executedSQL: string[] = []
    const mockDB: IDatabase = {
        execute: vi.fn(async (sql: string) => { executedSQL.push(sql); return { changes: 0 } }),
        query: vi.fn(async (sql: string) => {
            executedSQL.push(sql)
            if (sql.includes('journal_mode')) return [{ journal_mode: 'wal' }]
            if (sql.includes('busy_timeout')) return [{ busy_timeout: '5000' }]
            if (sql.includes('synchronous')) return [{ synchronous: '1' }]
            if (sql.includes('cache_size')) return [{ cache_size: '-2000' }]
            return []
        }),
        batch: vi.fn(async () => []),
    }
    return { mockDB, executedSQL }
}

describe('sqlite-config', () => {
    describe('DEFAULT_SQLITE_CONFIG', () => {
        it('has expected values', () => {
            expect(DEFAULT_SQLITE_CONFIG).toEqual({
                walMode: true,
                busyTimeoutMs: 5000,
                synchronous: 'NORMAL',
                cacheSize: -2000,
            })
        })
    })

    describe('applySQLiteConfig', () => {
        it('executes all 4 PRAGMAs by default', async () => {
            const { mockDB, executedSQL } = createMockConfigDB()
            await applySQLiteConfig(mockDB)
            expect(executedSQL).toContainEqual(expect.stringContaining('journal_mode=WAL'))
            expect(executedSQL).toContainEqual(expect.stringContaining('busy_timeout=5000'))
            expect(executedSQL).toContainEqual(expect.stringContaining('synchronous=NORMAL'))
            expect(executedSQL).toContainEqual(expect.stringContaining('cache_size=-2000'))
            expect(executedSQL).toHaveLength(4)
        })

        it('skips WAL when walMode is false', async () => {
            const { mockDB, executedSQL } = createMockConfigDB()
            await applySQLiteConfig(mockDB, { walMode: false })
            expect(executedSQL).not.toContainEqual(expect.stringContaining('journal_mode'))
            expect(executedSQL).toHaveLength(3)
        })

        it('uses custom busyTimeoutMs', async () => {
            const { mockDB, executedSQL } = createMockConfigDB()
            await applySQLiteConfig(mockDB, { busyTimeoutMs: 10000 })
            expect(executedSQL).toContainEqual(expect.stringContaining('busy_timeout=10000'))
        })

        it('uses custom synchronous level', async () => {
            const { mockDB, executedSQL } = createMockConfigDB()
            await applySQLiteConfig(mockDB, { synchronous: 'FULL' })
            expect(executedSQL).toContainEqual(expect.stringContaining('synchronous=FULL'))
        })

        it('uses custom cacheSize', async () => {
            const { mockDB, executedSQL } = createMockConfigDB()
            await applySQLiteConfig(mockDB, { cacheSize: -4000 })
            expect(executedSQL).toContainEqual(expect.stringContaining('cache_size=-4000'))
        })
    })

    describe('getSQLiteStatus', () => {
        it('queries all 4 PRAGMAs', async () => {
            const { mockDB, executedSQL } = createMockConfigDB()
            await getSQLiteStatus(mockDB)
            expect(executedSQL).toContainEqual(expect.stringContaining('journal_mode'))
            expect(executedSQL).toContainEqual(expect.stringContaining('busy_timeout'))
            expect(executedSQL).toContainEqual(expect.stringContaining('synchronous'))
            expect(executedSQL).toContainEqual(expect.stringContaining('cache_size'))
        })

        it('returns parsed results', async () => {
            const { mockDB } = createMockConfigDB()
            const status = await getSQLiteStatus(mockDB)
            expect(status).toEqual({
                journal_mode: 'wal',
                busy_timeout: '5000',
                synchronous: '1',
                cache_size: '-2000',
            })
        })
    })
})
