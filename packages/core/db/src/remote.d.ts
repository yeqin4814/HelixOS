import { IDatabase, ExecuteResult, Row } from "./types";
export declare class RemoteDB implements IDatabase {
    private client;
    constructor();
    execute(sql: string, args?: unknown[]): Promise<ExecuteResult>;
    query(sql: string, args?: unknown[]): Promise<Row[]>;
    batch(records: {
        sql: string;
        args?: unknown[];
    }[]): Promise<ExecuteResult[]>;
}
//# sourceMappingURL=remote.d.ts.map