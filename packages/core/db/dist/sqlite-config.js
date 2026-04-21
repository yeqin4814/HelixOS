export const DEFAULT_SQLITE_CONFIG = {
    walMode: true,
    busyTimeoutMs: 5000,
    synchronous: 'NORMAL',
    cacheSize: -2000,
};
export async function applySQLiteConfig(db, config) {
    const merged = Object.assign(Object.assign({}, DEFAULT_SQLITE_CONFIG), config);
    if (merged.walMode) {
        await db.execute('PRAGMA journal_mode=WAL');
    }
    await db.execute(`PRAGMA busy_timeout=${merged.busyTimeoutMs}`);
    await db.execute(`PRAGMA synchronous=${merged.synchronous}`);
    await db.execute(`PRAGMA cache_size=${merged.cacheSize}`);
}
export async function getSQLiteStatus(db) {
    const pragmas = ['journal_mode', 'busy_timeout', 'synchronous', 'cache_size'];
    const result = {};
    for (const pragma of pragmas) {
        const rows = await db.query(`PRAGMA ${pragma}`);
        if (rows.length > 0) {
            result[pragma] = String(rows[0][pragma]);
        }
    }
    return result;
}
//# sourceMappingURL=sqlite-config.js.map