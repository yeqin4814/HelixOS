import type { IDatabase } from './types';
export interface SQLiteConfig {
    walMode: boolean;
    busyTimeoutMs: number;
    synchronous: 'OFF' | 'NORMAL' | 'FULL';
    cacheSize: number;
}
export declare const DEFAULT_SQLITE_CONFIG: SQLiteConfig;
export declare function applySQLiteConfig(db: IDatabase, config?: Partial<SQLiteConfig>): Promise<void>;
export declare function getSQLiteStatus(db: IDatabase): Promise<Record<string, string>>;
//# sourceMappingURL=sqlite-config.d.ts.map