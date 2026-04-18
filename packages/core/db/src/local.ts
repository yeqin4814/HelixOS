import path from "path";
import { IDatabase, ExecuteResult, Row } from "./types";

interface BetterSqlite3Instance {
    prepare(sql: string): { run(...args: unknown[]): ExecuteResult; all(...args: unknown[]): Row[] }
    pragma(pragma: string): unknown
    transaction(fn: Function): Function
}

export class LocalDB implements IDatabase {
    private db: BetterSqlite3Instance

    constructor() {
        // Use eval('require') to hide the native dependency from the Next.js/Vercel bundler
        const Database = eval('require')("better-sqlite3")
        // Use a global variable to preserve the connection across hot reloads in development
        const globalForDb = global as unknown as { db: BetterSqlite3Instance }

        const dbPath = path.join(process.cwd(), "helix.db")
        console.log(`[DB] Opening local database at: ${path.resolve(dbPath)}`)
        this.db = globalForDb.db || new Database(dbPath)
        this.db.pragma('journal_mode = WAL')
        if (process.env.NODE_ENV !== "production") globalForDb.db = this.db
    }

    async execute(sql: string, args: unknown[] = []): Promise<ExecuteResult> {
        const stmt = this.db.prepare(sql)
        return stmt.run(...args)
    }

    async query(sql: string, args: unknown[] = []): Promise<Row[]> {
        const stmt = this.db.prepare(sql)
        const rows = stmt.all(...args)
        return rows
    }

    async batch(records: { sql: string, args?: unknown[] }[]): Promise<ExecuteResult[]> {
        const executeMany = this.db.transaction((recs: { sql: string, args?: unknown[] }[]) => {
            return recs.map(record => {
                const stmt = this.db.prepare(record.sql)
                return stmt.run(...(record.args || []))
            })
        })
        return executeMany(records)
    }
}
