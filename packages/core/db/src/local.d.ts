import { IDatabase, ExecuteResult, Row } from "./types";
export declare class LocalDB implements IDatabase {
    private client;
    constructor();
    execute(sql: string, args?: unknown[]): Promise<ExecuteResult>;
    query(sql: string, args?: unknown[]): Promise<Row[]>;
    batch(records: {
        sql: string;
        args?: unknown[];
    }[]): Promise<ExecuteResult[]>;
}
//# sourceMappingURL=local.d.ts.map