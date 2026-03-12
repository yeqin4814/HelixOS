import path from "path";
import { IDatabase, ExecuteResult, Row } from "./types";

interface BetterSqlite3Instance {
    prepare(sql: string): { run(...args: unknown[]): ExecuteResult; all(...args: unknown[]): Row[] }
    pragma(pragma: string): unknown
}

export class LocalDB implements IDatabase {
    private db: BetterSqlite3Instance

    constructor() {
        // Use eval('require') to hide the native dependency from the Next.js/Vercel bundler
        const Database = eval('require')("better-sqlite3")
        // Use a global variable to preserve the connection across hot reloads in development
        const globalForDb = global as unknown as { db: BetterSqlite3Instance }

        const dbPath = path.join(process.cwd(), "helix.db")
        console.log(`[DB] Opening local database at: ${dbPath}`)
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
        return stmt.all(...args)
    }

    async batch(records: { sql: string, args?: unknown[] }[]): Promise<ExecuteResult[]> {
        const results: ExecuteResult[] = []
        for (const record of records) {
            results.push(await this.execute(record.sql, record.args))
        }
        return results
    }
}
