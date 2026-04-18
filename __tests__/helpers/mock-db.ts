import { vi } from "vitest";
import type { IDatabase, ExecuteResult, Row } from "@/lib/db/types";

/**
 * Creates a mock IDatabase with sensible defaults.
 * Override individual methods as needed for specific test scenarios.
 */
export function createMockDB(overrides?: Partial<IDatabase>): IDatabase {
  return {
    execute: vi.fn().mockResolvedValue({ rows: [], changes: 0 } satisfies ExecuteResult),
    query: vi.fn().mockResolvedValue([] as Row[]),
    batch: vi.fn().mockResolvedValue([] as ExecuteResult[]),
    ...overrides,
  };
}

/**
 * Creates a mock DB pre-loaded with query results.
 * Useful when you need the DB to return specific rows.
 */
export function createMockDBWithRows(rows: Row[]): IDatabase {
  return createMockDB({
    query: vi.fn().mockResolvedValue(rows),
    execute: vi.fn().mockResolvedValue({ rows, changes: rows.length }),
  });
}
