export interface ExecuteResult {
    changes?: number;
    lastInsertRowid?: number | bigint;
    rows?: Row[];
}
export type Row = Record<string, unknown>;
export interface IDatabase {
    execute(sql: string, args?: unknown[]): Promise<ExecuteResult>;
    query(sql: string, args?: unknown[]): Promise<Row[]>;
    batch(records: {
        sql: string;
        args?: unknown[];
    }[]): Promise<ExecuteResult[]>;
    transaction?<T>(fn: (tx: IDatabase) => Promise<T>): Promise<T>;
}
//# sourceMappingURL=types.d.ts.map