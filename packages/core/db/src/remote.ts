import { createClient, type InValue } from "@libsql/client";
import { IDatabase, ExecuteResult, Row } from "./types";

export class RemoteDB implements IDatabase {
    private client: ReturnType<typeof createClient>

    constructor() {
        let url = process.env.TURSO_DATABASE_URL!;
        if (url.startsWith("libsql://")) {
            url = url.replace("libsql://", "https://");
        }
        
        console.log(`[RemoteDB] Initializing client...`);
        console.log(`[RemoteDB] URL: ${url}`);
        console.log(`[RemoteDB] Auth Token present: ${!!process.env.TURSO_AUTH_TOKEN}`);
        
        this.client = createClient({
            url: url,
            authToken: process.env.TURSO_AUTH_TOKEN,
        })
    }

    async execute(sql: string, args: unknown[] = []): Promise<ExecuteResult> {
        return this.client.execute({ sql, args: args as InValue[] }) as Promise<ExecuteResult>
    }

    async query(sql: string, args: unknown[] = []): Promise<Row[]> {
        const result = await this.client.execute({ sql, args: args as InValue[] })
        return result.rows as unknown as Row[]
    }

    async batch(records: { sql: string, args?: unknown[] }[]): Promise<ExecuteResult[]> {
        return this.client.batch(records.map(r => ({ sql: r.sql, args: (r.args || []) as InValue[] }))) as unknown as Promise<ExecuteResult[]>
    }
}
