import { createClient, Client } from "@libsql/client";
import { IDatabase, ExecuteResult, Row } from "./types";

export class LocalDB implements IDatabase {
    private client: Client

    constructor() {
        if (typeof window !== "undefined") {
            this.client = {} as any;
            return;
        }
        const dbPath = (process.env.DB_PATH || "file:helix.db").replace(/"/g, "").trim();
        console.log(`[DB] Opening local database at: ${dbPath}`);
        
        this.client = createClient({
            url: dbPath,
        });
    }

    async execute(sql: string, args: unknown[] = []): Promise<ExecuteResult> {
        const result = await this.client.execute({
            sql,
            args: args as any[]
        });
        return {
            changes: result.rowsAffected,
            lastInsertRowid: result.lastInsertRowid ? Number(result.lastInsertRowid) : undefined,
            rows: result.rows as any[]
        };
    }

    async query(sql: string, args: unknown[] = []): Promise<Row[]> {
        const result = await this.client.execute({
            sql,
            args: args as any[]
        });
        return result.rows as any[];
    }

    async batch(records: { sql: string, args?: unknown[] }[]): Promise<ExecuteResult[]> {
        const results = await this.client.batch(
            records.map(r => ({ sql: r.sql, args: (r.args || []) as any[] })),
            "write"
        );
        return results.map(result => ({
            changes: result.rowsAffected,
            lastInsertRowid: result.lastInsertRowid ? Number(result.lastInsertRowid) : undefined,
            rows: result.rows as any[]
        }));
    }
}
