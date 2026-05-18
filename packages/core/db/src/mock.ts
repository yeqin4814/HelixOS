import { IDatabase, ExecuteResult, Row } from "./types";

const ERROR_MESSAGE = "Database not configured. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN, or use local development mode.";

export class MockDB implements IDatabase {
    async execute(sql: string, args: unknown[] = []): Promise<ExecuteResult> {
        void sql;
        void args;
        throw new Error(ERROR_MESSAGE);
    }
    async query(sql: string, args: unknown[] = []): Promise<Row[]> {
        void sql;
        void args;
        throw new Error(ERROR_MESSAGE);
    }
    async batch(records: { sql: string, args?: unknown[] }[]): Promise<ExecuteResult[]> {
        void records;
        throw new Error(ERROR_MESSAGE);
    }
}
