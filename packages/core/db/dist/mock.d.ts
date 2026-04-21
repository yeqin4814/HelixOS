import { IDatabase, ExecuteResult, Row } from "./types";
export declare class MockDB implements IDatabase {
    execute(sql: string, args?: unknown[]): Promise<ExecuteResult>;
    query(sql: string, args?: unknown[]): Promise<Row[]>;
    batch(records: {
        sql: string;
        args?: unknown[];
    }[]): Promise<ExecuteResult[]>;
}
//# sourceMappingURL=mock.d.ts.map