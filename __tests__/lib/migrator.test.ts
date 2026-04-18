import { describe, it, expect, beforeEach } from 'vitest'
import { Migrator, Migration } from '@/lib/db/migrator'
import { IDatabase, ExecuteResult, Row } from '@/lib/db/types'

/**
 * In-memory mock DB that tracks SQL execution and simulates
 * a simple table store for the migrations table.
 */
class InMemoryDB implements IDatabase {
    public executedSQL: string[] = []
    private migrationsTable: Row[] = []
    private tableCreated = false

    async execute(sql: string, args: unknown[] = []): Promise<ExecuteResult> {
        this.executedSQL.push(sql)

        if (sql.includes('CREATE TABLE') && sql.includes('_migrations')) {
            this.tableCreated = true
            return { changes: 0 }
        }

        if (sql.includes('INSERT INTO _migrations')) {
            const version = args[0] as number
            const name = args[1] as string
            const applied_at = args[2] as string
            this.migrationsTable.push({ version, name, applied_at })
            return { changes: 1 }
        }

        // Any other execute (migration SQL) just succeeds
        return { changes: 0 }
    }

    async query(sql: string, args: unknown[] = []): Promise<Row[]> {
        this.executedSQL.push(sql)

        if (sql.includes('SELECT') && sql.includes('_migrations')) {
            const sorted = [...this.migrationsTable].sort(
                (a, b) => (a.version as number) - (b.version as number)
            )
            return sorted
        }

        return []
    }

    async batch(records: { sql: string; args?: unknown[] }[]): Promise<ExecuteResult[]> {
        const results: ExecuteResult[] = []
        for (const r of records) {
            results.push(await this.execute(r.sql, r.args))
        }
        return results
    }
}

describe('Migrator', () => {
    let db: InMemoryDB
    let migrator: Migrator

    beforeEach(() => {
        db = new InMemoryDB()
        migrator = new Migrator(db)
    })

    it('initialize creates migrations table', async () => {
        await migrator.initialize()
        const createSQL = db.executedSQL.find(
            (s) => s.includes('CREATE TABLE') && s.includes('_migrations')
        )
        expect(createSQL).toBeDefined()
        expect(createSQL).toContain('version')
        expect(createSQL).toContain('name')
        expect(createSQL).toContain('applied_at')
    })

    it('getAppliedVersions returns empty array initially', async () => {
        await migrator.initialize()
        const versions = await migrator.getAppliedVersions()
        expect(versions).toEqual([])
    })

    it('migrate applies migrations in order', async () => {
        await migrator.initialize()
        const migrations: Migration[] = [
            { version: 1, name: 'create_users', sql: 'CREATE TABLE users (id INTEGER)' },
            { version: 2, name: 'create_posts', sql: 'CREATE TABLE posts (id INTEGER)' },
            { version: 3, name: 'add_email', sql: 'ALTER TABLE users ADD email TEXT' },
        ]
        const result = await migrator.migrate(migrations)
        expect(result.applied).toEqual([1, 2, 3])
        expect(result.skipped).toEqual([])

        // Verify migration SQL was actually executed
        expect(db.executedSQL).toContain('CREATE TABLE users (id INTEGER)')
        expect(db.executedSQL).toContain('CREATE TABLE posts (id INTEGER)')
        expect(db.executedSQL).toContain('ALTER TABLE users ADD email TEXT')
    })

    it('migrate skips already-applied migrations', async () => {
        await migrator.initialize()
        const first: Migration[] = [
            { version: 1, name: 'create_users', sql: 'CREATE TABLE users (id INTEGER)' },
        ]
        await migrator.migrate(first)

        // Reset tracking to see what happens on second call
        db.executedSQL = []
        const all: Migration[] = [
            { version: 1, name: 'create_users', sql: 'CREATE TABLE users (id INTEGER)' },
            { version: 2, name: 'create_posts', sql: 'CREATE TABLE posts (id INTEGER)' },
        ]
        const result = await migrator.migrate(all)
        expect(result.applied).toEqual([2])
        expect(result.skipped).toEqual([1])
        // The skipped migration SQL should NOT have been executed again
        expect(db.executedSQL).not.toContain('CREATE TABLE users (id INTEGER)')
    })

    it('migrate is idempotent', async () => {
        await migrator.initialize()
        const migrations: Migration[] = [
            { version: 1, name: 'create_users', sql: 'CREATE TABLE users (id INTEGER)' },
        ]
        await migrator.migrate(migrations)
        const result = await migrator.migrate(migrations)
        expect(result.applied).toEqual([])
        expect(result.skipped).toEqual([1])
    })

    it('migrate returns applied and skipped counts', async () => {
        await migrator.initialize()
        // Pre-apply migration 1
        await migrator.migrate([
            { version: 1, name: 'create_users', sql: 'CREATE TABLE users (id INTEGER)' },
        ])

        const result = await migrator.migrate([
            { version: 1, name: 'create_users', sql: 'CREATE TABLE users (id INTEGER)' },
            { version: 2, name: 'create_posts', sql: 'CREATE TABLE posts (id INTEGER)' },
            { version: 3, name: 'add_email', sql: 'ALTER TABLE users ADD email TEXT' },
        ])
        expect(result.applied).toEqual([2, 3])
        expect(result.skipped).toEqual([1])
    })

    it('applies migrations in version order even if passed out of order', async () => {
        await migrator.initialize()
        const migrations: Migration[] = [
            { version: 3, name: 'add_email', sql: 'ALTER TABLE users ADD email TEXT' },
            { version: 1, name: 'create_users', sql: 'CREATE TABLE users (id INTEGER)' },
            { version: 2, name: 'create_posts', sql: 'CREATE TABLE posts (id INTEGER)' },
        ]
        const result = await migrator.migrate(migrations)
        expect(result.applied).toEqual([1, 2, 3])

        // Verify execution order: users before posts before email
        const userIdx = db.executedSQL.indexOf('CREATE TABLE users (id INTEGER)')
        const postIdx = db.executedSQL.indexOf('CREATE TABLE posts (id INTEGER)')
        const emailIdx = db.executedSQL.indexOf('ALTER TABLE users ADD email TEXT')
        expect(userIdx).toBeLessThan(postIdx)
        expect(postIdx).toBeLessThan(emailIdx)
    })

    it('records migration timestamp', async () => {
        await migrator.initialize()
        const before = new Date().toISOString()
        await migrator.migrate([
            { version: 1, name: 'create_users', sql: 'CREATE TABLE users (id INTEGER)' },
        ])
        const after = new Date().toISOString()

        // Query the migrations table via the DB
        const rows = await db.query('SELECT * FROM _migrations')
        expect(rows).toHaveLength(1)
        expect(rows[0].version).toBe(1)
        expect(rows[0].name).toBe('create_users')
        const appliedAt = rows[0].applied_at as string
        expect(appliedAt >= before).toBe(true)
        expect(appliedAt <= after).toBe(true)
    })
})
