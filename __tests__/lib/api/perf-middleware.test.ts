import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest, NextResponse } from "next/server";
import {
  PerfCollector,
  PerfMetric,
  perfCollector,
  withPerfTracking,
} from "@/lib/api/perf-middleware";

describe("perf-middleware", () => {
  let collector: PerfCollector;

  beforeEach(() => {
    collector = new PerfCollector();
  });

  // ---------- record ----------
  it("record adds metrics", () => {
    const metric: PerfMetric = {
      route: "/api/test",
      method: "GET",
      statusCode: 200,
      durationMs: 50,
      timestamp: Date.now(),
    };
    collector.record(metric);
    expect(collector.getMetrics()).toHaveLength(1);
    expect(collector.getMetrics()[0]).toEqual(metric);
  });

  // ---------- getMetrics ----------
  it("getMetrics returns all when no filter", () => {
    collector.record({ route: "/a", method: "GET", statusCode: 200, durationMs: 10, timestamp: 1 });
    collector.record({ route: "/b", method: "POST", statusCode: 201, durationMs: 20, timestamp: 2 });
    expect(collector.getMetrics()).toHaveLength(2);
  });

  it("getMetrics filters by route", () => {
    collector.record({ route: "/a", method: "GET", statusCode: 200, durationMs: 10, timestamp: 1 });
    collector.record({ route: "/b", method: "GET", statusCode: 200, durationMs: 20, timestamp: 2 });
    collector.record({ route: "/a", method: "POST", statusCode: 201, durationMs: 30, timestamp: 3 });
    const results = collector.getMetrics({ route: "/a" });
    expect(results).toHaveLength(2);
    expect(results.every((m) => m.route === "/a")).toBe(true);
  });

  it("getMetrics filters by since timestamp", () => {
    collector.record({ route: "/a", method: "GET", statusCode: 200, durationMs: 10, timestamp: 100 });
    collector.record({ route: "/a", method: "GET", statusCode: 200, durationMs: 20, timestamp: 200 });
    collector.record({ route: "/a", method: "GET", statusCode: 200, durationMs: 30, timestamp: 300 });
    const results = collector.getMetrics({ since: 200 });
    expect(results).toHaveLength(2);
    expect(results.every((m) => m.timestamp >= 200)).toBe(true);
  });

  it("getMetrics respects limit", () => {
    for (let i = 0; i < 10; i++) {
      collector.record({ route: "/a", method: "GET", statusCode: 200, durationMs: i, timestamp: i });
    }
    expect(collector.getMetrics({ limit: 3 })).toHaveLength(3);
  });

  // ---------- getAverageLatency ----------
  it("getAverageLatency calculates correctly", () => {
    collector.record({ route: "/a", method: "GET", statusCode: 200, durationMs: 100, timestamp: 1 });
    collector.record({ route: "/b", method: "GET", statusCode: 200, durationMs: 200, timestamp: 2 });
    collector.record({ route: "/a", method: "GET", statusCode: 200, durationMs: 300, timestamp: 3 });
    expect(collector.getAverageLatency()).toBe(200);
  });

  it("getAverageLatency filters by route", () => {
    collector.record({ route: "/a", method: "GET", statusCode: 200, durationMs: 100, timestamp: 1 });
    collector.record({ route: "/b", method: "GET", statusCode: 200, durationMs: 200, timestamp: 2 });
    collector.record({ route: "/a", method: "GET", statusCode: 200, durationMs: 300, timestamp: 3 });
    expect(collector.getAverageLatency("/a")).toBe(200);
    expect(collector.getAverageLatency("/b")).toBe(200);
  });

  it("getAverageLatency returns 0 when no metrics", () => {
    expect(collector.getAverageLatency()).toBe(0);
  });

  // ---------- getSlowRequests ----------
  it("getSlowRequests uses default threshold 1000ms", () => {
    collector.record({ route: "/a", method: "GET", statusCode: 200, durationMs: 500, timestamp: 1 });
    collector.record({ route: "/b", method: "GET", statusCode: 200, durationMs: 1500, timestamp: 2 });
    collector.record({ route: "/c", method: "GET", statusCode: 200, durationMs: 2000, timestamp: 3 });
    const slow = collector.getSlowRequests();
    expect(slow).toHaveLength(2);
    expect(slow.every((m) => m.durationMs >= 1000)).toBe(true);
  });

  it("getSlowRequests uses custom threshold", () => {
    collector.record({ route: "/a", method: "GET", statusCode: 200, durationMs: 50, timestamp: 1 });
    collector.record({ route: "/b", method: "GET", statusCode: 200, durationMs: 150, timestamp: 2 });
    const slow = collector.getSlowRequests(100);
    expect(slow).toHaveLength(1);
    expect(slow[0].route).toBe("/b");
  });

  // ---------- ring buffer ----------
  it("ring buffer caps at 1000 entries", () => {
    for (let i = 0; i < 1100; i++) {
      collector.record({ route: `/r${i}`, method: "GET", statusCode: 200, durationMs: i, timestamp: i });
    }
    const all = collector.getMetrics();
    expect(all).toHaveLength(1000);
    // oldest entries should be gone — first entry should be r100
    expect(all[0].route).toBe("/r100");
  });

  // ---------- clear ----------
  it("clear removes all", () => {
    collector.record({ route: "/a", method: "GET", statusCode: 200, durationMs: 10, timestamp: 1 });
    collector.record({ route: "/b", method: "GET", statusCode: 200, durationMs: 20, timestamp: 2 });
    collector.clear();
    expect(collector.getMetrics()).toHaveLength(0);
  });

  // ---------- singleton ----------
  it("perfCollector is a singleton instance", () => {
    expect(perfCollector).toBeInstanceOf(PerfCollector);
  });

  // ---------- withPerfTracking ----------
  it("withPerfTracking records timing on success", async () => {
    const testCollector = new PerfCollector();
    const handler = async (req: NextRequest) => NextResponse.json({ ok: true }, { status: 200 });
    const wrapped = withPerfTracking(handler, testCollector);

    const req = new NextRequest("http://localhost/api/test", { method: "GET" });
    const res = await wrapped(req);

    expect(res.status).toBe(200);
    const metrics = testCollector.getMetrics();
    expect(metrics).toHaveLength(1);
    expect(metrics[0].route).toBe("/api/test");
    expect(metrics[0].method).toBe("GET");
    expect(metrics[0].statusCode).toBe(200);
    expect(metrics[0].durationMs).toBeGreaterThanOrEqual(0);
  });

  it("withPerfTracking records timing on error", async () => {
    const testCollector = new PerfCollector();
    const handler = async (_req: NextRequest) => {
      throw new Error("boom");
    };
    const wrapped = withPerfTracking(handler, testCollector);

    const req = new NextRequest("http://localhost/api/test", { method: "POST" });
    const res = await wrapped(req);

    expect(res.status).toBe(500);
    const metrics = testCollector.getMetrics();
    expect(metrics).toHaveLength(1);
    expect(metrics[0].statusCode).toBe(500);
    expect(metrics[0].method).toBe("POST");
  });
});
