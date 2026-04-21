import { describe, it, expect } from "vitest";
import {
  safeExec,
  SafeExecError,
  sanitizeShellArg,
} from "@/lib/shell/safe-exec";

describe("safeExec", () => {
  it("runs a command and returns stdout", async () => {
    const result = await safeExec("echo", ["hello"]);
    expect(result.stdout.trim()).toBe("hello");
  });

  it("captures stderr", async () => {
    // Write to stderr via sh -c
    const result = await safeExec("sh", ["-c", "echo errout >&2"]);
    expect(result.stderr.trim()).toBe("errout");
  });

  it("returns exitCode 0 on success", async () => {
    const result = await safeExec("true", []);
    expect(result.exitCode).toBe(0);
  });

  it("returns non-zero exitCode on failure", async () => {
    const result = await safeExec("false", []);
    expect(result.exitCode).not.toBe(0);
  });

  it("times out after specified duration", async () => {
    await expect(
      safeExec("sleep", ["10"], { timeoutMs: 200 })
    ).rejects.toThrow(/timed out/i);
  });

  it("does not interpret shell metacharacters", async () => {
    // "hello; rm -rf /" should be treated as a single literal argument
    const result = await safeExec("echo", ["hello; rm -rf /"]);
    expect(result.stdout.trim()).toBe("hello; rm -rf /");
  });
});

describe("SafeExecError", () => {
  it("includes command info", () => {
    const err = new SafeExecError("git", ["add", "file.txt"], 1, "out", "err");
    expect(err).toBeInstanceOf(Error);
    expect(err.command).toBe("git");
    expect(err.args).toEqual(["add", "file.txt"]);
    expect(err.exitCode).toBe(1);
    expect(err.stdout).toBe("out");
    expect(err.stderr).toBe("err");
    expect(err.message).toContain("git");
  });
});

describe("sanitizeShellArg", () => {
  it("strips shell metacharacters", () => {
    const result = sanitizeShellArg("hello;rm -rf /");
    expect(result).not.toContain(";");
    expect(result).toContain("hello");
  });

  it("preserves normal strings", () => {
    expect(sanitizeShellArg("my-file.txt")).toBe("my-file.txt");
    expect(sanitizeShellArg("path/to/file")).toBe("path/to/file");
  });

  it("handles empty string", () => {
    expect(sanitizeShellArg("")).toBe("");
  });
});
