import { createClient } from "@libsql/client";
export class LocalDB {
    constructor() {
        if (typeof window !== "undefined") {
            this.client = {};
            return;
        }
        const dbPath = process.env.DB_PATH || "file:helix.db";
        console.log(`[DB] Opening local database at: ${dbPath}`);
        this.client = createClient({
            url: dbPath,
        });
    }
    async execute(sql, args = []) {
        const result = await this.client.execute({
            sql,
            args: args
        });
        return {
            changes: result.rowsAffected,
            lastInsertRowid: result.lastInsertRowid ? Number(result.lastInsertRowid) : undefined,
            rows: result.rows
        };
    }
    async query(sql, args = []) {
        const result = await this.client.execute({
            sql,
            args: args
        });
        return result.rows;
    }
    async batch(records) {
        const results = await this.client.batch(records.map(r => ({ sql: r.sql, args: (r.args || []) })), "write");
        return results.map(result => ({
            changes: result.rowsAffected,
            lastInsertRowid: result.lastInsertRowid ? Number(result.lastInsertRowid) : undefined,
            rows: result.rows
        }));
    }
}
//# sourceMappingURL=local.js.map