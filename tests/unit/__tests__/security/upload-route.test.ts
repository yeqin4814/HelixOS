import { describe, it, expect, vi, beforeEach } from "vitest";

// ── Mocks ──────────────────────────────────────────────────────────

// Mock route-security
const mockRequireAuthenticated = vi.fn();
vi.mock("@/lib/api/route-security", () => ({
  requireAuthenticated: (...args: any[]) => mockRequireAuthenticated(...args),
}));

// Mock child_process — spy on spawn, ensure execSync is never used
const mockSpawn = vi.fn();
vi.mock("child_process", () => ({
  default: {
    spawn: (...args: any[]) => mockSpawn(...args),
    execSync: () => { throw new Error("execSync must not be used"); },
  },
  spawn: (...args: any[]) => mockSpawn(...args),
  execSync: () => { throw new Error("execSync must not be used"); },
}));

// Mock fs
const mockWriteFileSync = vi.fn();
const mockUnlinkSync = vi.fn();
const mockExistsSync = vi.fn().mockReturnValue(true);
vi.mock("fs", () => ({
  default: {
    writeFileSync: (...args: any[]) => mockWriteFileSync(...args),
    unlinkSync: (...args: any[]) => mockUnlinkSync(...args),
    existsSync: (...args: any[]) => mockExistsSync(...args),
  },
  writeFileSync: (...args: any[]) => mockWriteFileSync(...args),
  unlinkSync: (...args: any[]) => mockUnlinkSync(...args),
  existsSync: (...args: any[]) => mockExistsSync(...args),
}));

// Mock file-provider
vi.mock("@/lib/storage/file-provider", () => ({
  fileProvider: {
    saveFile: vi.fn().mockResolvedValue("/storage/test-file.pdf"),
  },
}));

// Mock orchestrator
vi.mock("@/packages/core/agents/src/protocol-engine/orchestrator", () => ({
  ProtocolOrchestrator: class {
    process = vi.fn().mockResolvedValue({
      state: { title: "Test Protocol", description: "desc", pico: {}, methodsLog: [], qualityScore: 80, refinementCount: 1 },
      tasks: [],
      status: "complete",
    });
  },
}));

// ── Helpers ─────────────────────────────────────────────────────────

function makeFile(name: string, content = "test content") {
  const encoder = new TextEncoder();
  const buffer = encoder.encode(content).buffer;
  return {
    name,
    type: "application/pdf",
    arrayBuffer: async () => buffer,
  } as unknown as File;
}

function makeRequest(file: File): any {
  // Create a mock NextRequest that returns a proper formData
  return {
    formData: async () => {
      const fd = new Map();
      fd.set("file", file);
      return { get: (key: string) => fd.get(key) } as any;
    },
    headers: new Headers(),
  };
}

// ── Tests ───────────────────────────────────────────────────────────

describe("POST /api/protocol/upload — security", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Default: auth passes
    mockRequireAuthenticated.mockResolvedValue({
      user: { id: "u1", email: "test@test.com", role: "admin" },
    });
  });

  // 1. Auth check
  it("rejects request without authentication", async () => {
    const { NextResponse } = await import("next/server");
    mockRequireAuthenticated.mockResolvedValue({
      response: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    });

    const { POST } = await import("@/app/api/protocol/upload/route");
    const res = await POST(makeRequest(makeFile("test.pdf")) as any);

    expect(res.status).toBe(401);
  });

  // 2. Extension validation
  it("rejects files with dangerous extensions", async () => {
    const { POST } = await import("@/app/api/protocol/upload/route");

    for (const name of ["evil.exe", "hack.sh", "script.py"]) {
      const res = await POST(makeRequest(makeFile(name)) as any);
      expect(res.status).toBe(400);
      const body = await res.json();
      expect(body.error).toMatch(/extension/i);
    }
  });

  // 3. Random filename (no user-controlled name in temp path)
  it("generates random filename, not user-provided", async () => {
    // Setup spawn to succeed
    setupSpawnSuccess('{"content":"extracted text","method":"local"}');

    const { POST } = await import("@/app/api/protocol/upload/route");
    // Use a distinctive filename
    const res = await POST(makeRequest(makeFile("DISTINCTIVE_NAME.pdf")) as any);

    // The temp path written should NOT contain user filename
    if (mockWriteFileSync.mock.calls.length > 0) {
      const writtenPath = mockWriteFileSync.mock.calls[0][0] as string;
      expect(writtenPath).not.toContain("DISTINCTIVE_NAME");
    }
  });

  // 4. No execSync
  it("does not use execSync", async () => {
    setupSpawnSuccess('{"content":"extracted text","method":"local"}');
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("no remote")));

    const { POST } = await import("@/app/api/protocol/upload/route");
    const res = await POST(makeRequest(makeFile("test.pdf")) as any);

    // If execSync were called, it would throw from our mock
    // Also verify spawn was called instead
    expect(mockSpawn).toHaveBeenCalled();
  });

  // 5. No stack trace leak
  it("does not leak stack traces in error response", async () => {
    // Make everything fail to trigger error path
    mockRequireAuthenticated.mockResolvedValue({
      user: { id: "u1", email: "test@test.com", role: "admin" },
    });
    // Setup spawn to fail
    setupSpawnFailure("extraction failed");

    // Also make remote fetch fail
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network error")));

    const { POST } = await import("@/app/api/protocol/upload/route");
    const res = await POST(makeRequest(makeFile("test.pdf")) as any);
    const body = await res.json();

    expect(body).not.toHaveProperty("details");
    if (body.error) {
      expect(body.error).not.toMatch(/at\s+\w+\s+\(/); // no stack frames
    }
  });

  // 6. Happy path
  it("accepts valid PDF upload", async () => {
    setupSpawnSuccess('{"content":"extracted text","method":"local"}');
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("no remote")));

    const { POST } = await import("@/app/api/protocol/upload/route");
    const res = await POST(makeRequest(makeFile("protocol.pdf")) as any);

    const body = await res.json();
    expect(body.error).toBeUndefined();
    expect(res.status).toBe(200);
    expect(body).toHaveProperty("id");
    expect(body).toHaveProperty("title");
  });
});

// ── Spawn helpers ───────────────────────────────────────────────────

function setupSpawnSuccess(stdout: string) {
  const { EventEmitter } = require("events");
  const { Readable } = require("stream");

  mockSpawn.mockImplementation(() => {
    const proc = new EventEmitter();
    proc.stdout = Readable.from([stdout]);
    proc.stderr = Readable.from([]);
    setTimeout(() => proc.emit("close", 0), 10);
    return proc;
  });
}

function setupSpawnFailure(stderr: string) {
  const { EventEmitter } = require("events");
  const { Readable } = require("stream");

  mockSpawn.mockImplementation(() => {
    const proc = new EventEmitter();
    proc.stdout = Readable.from([]);
    proc.stderr = Readable.from([stderr]);
    setTimeout(() => proc.emit("close", 1), 10);
    return proc;
  });
}
