import { IDatabase } from './types'

export interface Migration {
    version: number
    name: string
    sql: string
}

export interface MigrateResult {
    applied: number[]
    skipped: number[]
}

export class Migrator {
    constructor(private db: IDatabase) {}

    async initialize(): Promise<void> {
        await this.db.execute(`
            CREATE TABLE IF NOT EXISTS _migrations (
                version INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                applied_at TEXT NOT NULL
            )
        `)
    }

    async getAppliedVersions(): Promise<number[]> {
        const rows = await this.db.query(
            'SELECT version FROM _migrations ORDER BY version'
        )
        return rows.map((r) => r.version as number)
    }

    async migrate(migrations: Migration[]): Promise<MigrateResult> {
        const applied: number[] = []
        const skipped: number[] = []

        const sorted = [...migrations].sort((a, b) => a.version - b.version)
        const alreadyApplied = new Set(await this.getAppliedVersions())

        for (const m of sorted) {
            if (alreadyApplied.has(m.version)) {
                skipped.push(m.version)
                continue
            }

            await this.db.execute(m.sql)
            await this.db.execute(
                'INSERT INTO _migrations (version, name, applied_at) VALUES (?, ?, ?)',
                [m.version, m.name, new Date().toISOString()]
            )
            applied.push(m.version)
        }

        return { applied, skipped }
    }
}
