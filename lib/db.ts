import { createClient } from "@libsql/client"
import path from "path"
// better-sqlite3 is imported dynamically in createDatabase to avoid Vercel build errors

/**
 * Unified Database Client
 * Supports both Local SQLite (better-sqlite3) and Remote LibSQL (Turso).
 */

const isProd = process.env.NODE_ENV === "production" || process.env.TURSO_DATABASE_URL

// Interface for our unified DB wrapper
interface IDatabase {
    execute(sql: string, args?: any[]): Promise<any>
    query(sql: string, args?: any[]): Promise<any[]>
    batch(records: { sql: string, args?: any[] }[]): Promise<any>
}

class LocalDB implements IDatabase {
    private db: any

    constructor() {
        // Use eval('require') to hide the native dependency from the Next.js/Vercel bundler
        const Database = eval('require')("better-sqlite3")
        // Use a global variable to preserve the connection across hot reloads in development
        const globalForDb = global as unknown as { db: any }

        const dbPath = path.join(process.cwd(), "helix.db")
        console.log(`[DB] Opening local database at: ${dbPath}`)
        this.db = globalForDb.db || new Database(dbPath)
        this.db.pragma('journal_mode = WAL') // Enable Write-Ahead Logging for better concurrency
        if (process.env.NODE_ENV !== "production") globalForDb.db = this.db
    }

    async execute(sql: string, args: any[] = []): Promise<any> {
        const stmt = this.db.prepare(sql)
        return stmt.run(...args)
    }

    async query(sql: string, args: any[] = []): Promise<any[]> {
        const stmt = this.db.prepare(sql)
        return stmt.all(...args)
    }

    async batch(records: { sql: string, args?: any[] }[]): Promise<any> {
        const results = []
        for (const record of records) {
            results.push(await this.execute(record.sql, record.args))
        }
        return results
    }
}

class RemoteDB implements IDatabase {
    private client: ReturnType<typeof createClient>

    constructor() {
        console.log(`[DB] Connecting to remote database: ${process.env.TURSO_DATABASE_URL}`)
        this.client = createClient({
            url: process.env.TURSO_DATABASE_URL!,
            authToken: process.env.TURSO_AUTH_TOKEN,
        })
    }

    async execute(sql: string, args: any[] = []): Promise<any> {
        return this.client.execute({ sql, args })
    }

    async query(sql: string, args: any[] = []): Promise<any[]> {
        const result = await this.client.execute({ sql, args })
        return result.rows
    }

    async batch(records: { sql: string, args?: any[] }[]): Promise<any> {
        return this.client.batch(records as any)
    }
}

class MockDB implements IDatabase {
    async execute(sql: string, args: any[] = []): Promise<any> {
        console.warn("MOCK DB EXECUTE: Database not configured.")
        return { rows: [] }
    }
    async query(sql: string, args: any[] = []): Promise<any[]> {
        console.warn("MOCK DB QUERY: Database not configured.")
        return []
    }
    async batch(records: { sql: string, args?: any[] }[]): Promise<any> {
        console.warn("MOCK DB BATCH: Database not configured.")
        return []
    }
}

// Factory function to ensure correct DB based on environment
function createDatabase(): IDatabase {
    if (process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN) {
        return new RemoteDB()
    }

    // In Vercel usage, we must avoid better-sqlite3 if we aren't using it
    if (process.env.NODE_ENV === "production") {
        // Fallback or Error if Turso isn't configured in Prod
        // We can't use LocalDB in Vercel Serverless (read-only FS / no native bindings usually)
        // unless specifically configured.
        // For now, we'll try RemoteDB if URL exists, else throw or warn.
        if (!process.env.TURSO_DATABASE_URL) {
            console.warn("WARNING: TURSO_DATABASE_URL not set. Using MockDB for build/runtime safety.")
            return new MockDB()
        }
        return new RemoteDB() // Try remote even if missing vars to fail explicitly on connection
    }

    return new LocalDB()
}

export const db: IDatabase = createDatabase()
