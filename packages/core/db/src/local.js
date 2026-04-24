import path from "path";
export class LocalDB {
    constructor() {
        // Use eval('require') to hide the native dependency from the Next.js/Vercel bundler
        const Database = eval('require')("better-sqlite3");
        // Use a global variable to preserve the connection across hot reloads in development
        const globalForDb = global;
        const dbPath = path.join(process.cwd(), "helix.db");
        console.log(`[DB] Opening local database at: ${path.resolve(dbPath)}`);
        this.db = globalForDb.db || new Database(dbPath);
        this.db.pragma('journal_mode = WAL');
        if (process.env.NODE_ENV !== "production")
            globalForDb.db = this.db;
    }
    async execute(sql, args = []) {
        const stmt = this.db.prepare(sql);
        return stmt.run(...args);
    }
    async query(sql, args = []) {
        const stmt = this.db.prepare(sql);
        const rows = stmt.all(...args);
        return rows;
    }
    async batch(records) {
        const executeMany = this.db.transaction((recs) => {
            return recs.map(record => {
                const stmt = this.db.prepare(record.sql);
                return stmt.run(...(record.args || []));
            });
        });
        return executeMany(records);
    }
}
//# sourceMappingURL=local.js.map