import { IDatabase } from './types';
export interface Migration {
    version: number;
    name: string;
    sql: string;
}
export interface MigrateResult {
    applied: number[];
    skipped: number[];
}
export declare class Migrator {
    private db;
    constructor(db: IDatabase);
    initialize(): Promise<void>;
    getAppliedVersions(): Promise<number[]>;
    migrate(migrations: Migration[]): Promise<MigrateResult>;
}
//# sourceMappingURL=migrator.d.ts.map