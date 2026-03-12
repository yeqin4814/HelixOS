import { IDatabase, ExecuteResult, Row } from "./types";

export class MockDB implements IDatabase {
    async execute(sql: string, args: unknown[] = []): Promise<ExecuteResult> {
        console.warn("MOCK DB EXECUTE: Database not configured.")
        return { rows: [] }
    }
    async query(sql: string, args: unknown[] = []): Promise<Row[]> {
        console.warn("MOCK DB QUERY: Database not configured.")
        return []
    }
    async batch(records: { sql: string, args?: unknown[] }[]): Promise<ExecuteResult[]> {
        console.warn("MOCK DB BATCH: Database not configured.")
        return []
    }
}
