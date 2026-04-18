import type { IDatabase } from './types'

export interface SQLiteConfig {
    walMode: boolean
    busyTimeoutMs: number
    synchronous: 'OFF' | 'NORMAL' | 'FULL'
    cacheSize: number
}

export const DEFAULT_SQLITE_CONFIG: SQLiteConfig = {
    walMode: true,
    busyTimeoutMs: 5000,
    synchronous: 'NORMAL',
    cacheSize: -2000,
}

export async function applySQLiteConfig(
    db: IDatabase,
    config?: Partial<SQLiteConfig>,
): Promise<void> {
    const merged = { ...DEFAULT_SQLITE_CONFIG, ...config }

    if (merged.walMode) {
        await db.execute('PRAGMA journal_mode=WAL')
    }
    await db.execute(`PRAGMA busy_timeout=${merged.busyTimeoutMs}`)
    await db.execute(`PRAGMA synchronous=${merged.synchronous}`)
    await db.execute(`PRAGMA cache_size=${merged.cacheSize}`)
}

export async function getSQLiteStatus(
    db: IDatabase,
): Promise<Record<string, string>> {
    const pragmas = ['journal_mode', 'busy_timeout', 'synchronous', 'cache_size'] as const
    const result: Record<string, string> = {}

    for (const pragma of pragmas) {
        const rows = await db.query(`PRAGMA ${pragma}`)
        if (rows.length > 0) {
            result[pragma] = String(rows[0][pragma])
        }
    }

    return result
}
