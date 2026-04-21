import { IDatabase, ExecuteResult, Row } from "./types";

const ERROR_MESSAGE = "Database not configured. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN, or use local development mode.";

export class MockDB implements IDatabase {
    async execute(sql: string, args: unknown[] = []): Promise<ExecuteResult> {
        throw new Error(ERROR_MESSAGE);
    }
    async query(sql: string, args: unknown[] = []): Promise<Row[]> {
        throw new Error(ERROR_MESSAGE);
    }
    async batch(records: { sql: string, args?: unknown[] }[]): Promise<ExecuteResult[]> {
        throw new Error(ERROR_MESSAGE);
    }
}
