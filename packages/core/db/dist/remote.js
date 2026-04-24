import { createClient } from "@libsql/client";
export class RemoteDB {
    constructor() {
        console.log(`[DB] Connecting to remote database: ${process.env.TURSO_DATABASE_URL}`);
        this.client = createClient({
            url: process.env.TURSO_DATABASE_URL,
            authToken: process.env.TURSO_AUTH_TOKEN,
        });
    }
    async execute(sql, args = []) {
        return this.client.execute({ sql, args: args });
    }
    async query(sql, args = []) {
        const result = await this.client.execute({ sql, args: args });
        return result.rows;
    }
    async batch(records) {
        return this.client.batch(records.map(r => ({ sql: r.sql, args: (r.args || []) })));
    }
}
//# sourceMappingURL=remote.js.map