export class Migrator {
    constructor(db) {
        this.db = db;
    }
    async initialize() {
        await this.db.execute(`
            CREATE TABLE IF NOT EXISTS _migrations (
                version INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                applied_at TEXT NOT NULL
            )
        `);
    }
    async getAppliedVersions() {
        const rows = await this.db.query('SELECT version FROM _migrations ORDER BY version');
        return rows.map((r) => r.version);
    }
    async migrate(migrations) {
        const applied = [];
        const skipped = [];
        const sorted = [...migrations].sort((a, b) => a.version - b.version);
        const alreadyApplied = new Set(await this.getAppliedVersions());
        for (const m of sorted) {
            if (alreadyApplied.has(m.version)) {
                skipped.push(m.version);
                continue;
            }
            await this.db.execute(m.sql);
            await this.db.execute('INSERT INTO _migrations (version, name, applied_at) VALUES (?, ?, ?)', [m.version, m.name, new Date().toISOString()]);
            applied.push(m.version);
        }
        return { applied, skipped };
    }
}
//# sourceMappingURL=migrator.js.map