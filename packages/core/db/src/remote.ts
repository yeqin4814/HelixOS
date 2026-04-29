import { createClient, type InValue } from "@libsql/client";
import { IDatabase, ExecuteResult, Row } from "./types";

export class RemoteDB implements IDatabase {
    private client: ReturnType<typeof createClient>

    constructor() {
        // Sanitize environment variables (remove quotes if present)
        let url = (process.env.TURSO_DATABASE_URL || "").replace(/"/g, "").trim();
        const authToken = (process.env.TURSO_AUTH_TOKEN || "").replace(/"/g, "").trim();

        if (url.startsWith("libsql://")) {
            url = url.replace("libsql://", "https://");
        }
        
        console.log(`[RemoteDB] Initializing client...`);
        console.log(`[RemoteDB] URL: ${url}`);
        console.log(`[RemoteDB] Auth Token present: ${!!authToken}`);
        
        this.client = createClient({
            url: url,
            authToken: authToken,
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
