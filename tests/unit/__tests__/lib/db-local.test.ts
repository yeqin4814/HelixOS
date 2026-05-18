import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// --- Mock better-sqlite3 ---

const mockRun = vi.fn().mockReturnValue({ changes: 1, lastInsertRowid: 1 });
const mockAll = vi.fn().mockReturnValue([]);
const mockPrepare = vi.fn().mockReturnValue({ run: mockRun, all: mockAll });
const mockPragma = vi.fn();
// transaction: wraps fn so calling the result invokes fn
const mockTransaction = vi.fn((fn: (...args: unknown[]) => unknown) => fn);

const MockDatabase = vi.fn(function (this: any) {
  this.prepare = mockPrepare;
  this.pragma = mockPragma;
  this.transaction = mockTransaction;
});

// Mock eval('require') to return our mock
const originalEval = globalThis.eval;
vi.stubGlobal(
  "eval",
  vi.fn((code: string) => {
    if (code === "require") {
      return (mod: string) => {
        if (mod === "better-sqlite3") return MockDatabase;
        return originalEval(code)(mod);
      };
    }
    return originalEval(code);
  })
);

// Must import AFTER mocks are set up
import { LocalDB } from "@/lib/db/local";
import type { IDatabase } from "@/lib/db/types";

describe("LocalDB", () => {
  let savedEnv: string | undefined;

  beforeEach(() => {
    savedEnv = process.env.NODE_ENV;
    vi.clearAllMocks();
    // Reset global db to avoid cross-test leakage
    delete (global as any).db;
  });

  afterEach(() => {
    process.env.NODE_ENV = savedEnv;
  });

  it("implements IDatabase — all methods exist", () => {
    const db: IDatabase = new LocalDB();
    expect(typeof db.execute).toBe("function");
    expect(typeof db.query).toBe("function");
    expect(typeof db.batch).toBe("function");
  });

  it("execute runs prepared statement with args", async () => {
    const db = new LocalDB();
    const result = await db.execute("INSERT INTO t VALUES (?)", [42]);

    expect(mockPrepare).toHaveBeenCalledWith("INSERT INTO t VALUES (?)");
    expect(mockRun).toHaveBeenCalledWith(42);
    expect(result).toEqual({ changes: 1, lastInsertRowid: 1 });
  });

  it("query returns rows from prepared statement", async () => {
    const rows = [{ id: 1, name: "a" }, { id: 2, name: "b" }];
    mockAll.mockReturnValueOnce(rows);

    const db = new LocalDB();
    const result = await db.query("SELECT * FROM t WHERE id > ?", [0]);

    expect(mockPrepare).toHaveBeenCalledWith("SELECT * FROM t WHERE id > ?");
    expect(mockAll).toHaveBeenCalledWith(0);
    expect(result).toEqual(rows);
  });

  it("batch wraps operations in a transaction", async () => {
    const db = new LocalDB();
    const ops = [
      { sql: "INSERT INTO t VALUES (?)", args: [1] },
      { sql: "INSERT INTO t VALUES (?)", args: [2] },
    ];

    await db.batch(ops);

    expect(mockTransaction).toHaveBeenCalledOnce();
    // The transaction callback should have prepared both statements
    expect(mockPrepare).toHaveBeenCalledWith("INSERT INTO t VALUES (?)");
    expect(mockRun).toHaveBeenCalledWith(1);
    expect(mockRun).toHaveBeenCalledWith(2);
  });

  it("batch returns results for each operation", async () => {
    mockRun
      .mockReturnValueOnce({ changes: 1, lastInsertRowid: 1 })
      .mockReturnValueOnce({ changes: 1, lastInsertRowid: 2 })
      .mockReturnValueOnce({ changes: 1, lastInsertRowid: 3 });

    const db = new LocalDB();
    const results = await db.batch([
      { sql: "INSERT INTO a VALUES (?)", args: [1] },
      { sql: "INSERT INTO b VALUES (?)", args: [2] },
      { sql: "INSERT INTO c VALUES (?)", args: [3] },
    ]);

    expect(results).toHaveLength(3);
    expect(results[0]).toEqual({ changes: 1, lastInsertRowid: 1 });
    expect(results[1]).toEqual({ changes: 1, lastInsertRowid: 2 });
    expect(results[2]).toEqual({ changes: 1, lastInsertRowid: 3 });
  });

  it("constructor sets WAL mode", () => {
    new LocalDB();
    expect(mockPragma).toHaveBeenCalledWith("journal_mode = WAL");
  });

  it("constructor reuses global connection in development", () => {
    process.env.NODE_ENV = "development";

    new LocalDB(); // first — creates connection, sets global
    const callCount1 = MockDatabase.mock.calls.length;

    new LocalDB(); // second — should reuse global
    const callCount2 = MockDatabase.mock.calls.length;

    // MockDatabase should only have been called once for the first instance
    // The second should reuse (global as any).db
    // But since our mock transaction/pragma still gets called, we check constructor calls
    expect(callCount2).toBe(callCount1);
  });
});
