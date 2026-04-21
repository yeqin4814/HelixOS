import { NextRequest, NextResponse } from "next/server";

export type PerfMetric = {
  route: string;
  method: string;
  statusCode: number;
  durationMs: number;
  timestamp: number;
};

const MAX_ENTRIES = 1000;

export class PerfCollector {
  private buffer: PerfMetric[] = [];

  record(metric: PerfMetric): void {
    this.buffer.push(metric);
    if (this.buffer.length > MAX_ENTRIES) {
      this.buffer = this.buffer.slice(this.buffer.length - MAX_ENTRIES);
    }
  }

  getMetrics(options?: {
    route?: string;
    since?: number;
    limit?: number;
  }): PerfMetric[] {
    let results = [...this.buffer];
    if (options?.route) {
      results = results.filter((m) => m.route === options.route);
    }
    if (options?.since != null) {
      results = results.filter((m) => m.timestamp >= options.since!);
    }
    if (options?.limit != null) {
      results = results.slice(0, options.limit);
    }
    return results;
  }

  getAverageLatency(route?: string): number {
    const metrics = route ? this.getMetrics({ route }) : this.getMetrics();
    if (metrics.length === 0) return 0;
    return metrics.reduce((sum, m) => sum + m.durationMs, 0) / metrics.length;
  }

  getSlowRequests(thresholdMs: number = 1000): PerfMetric[] {
    return this.buffer.filter((m) => m.durationMs >= thresholdMs);
  }

  clear(): void {
    this.buffer = [];
  }
}

export const perfCollector = new PerfCollector();

export function withPerfTracking(
  handler: (req: NextRequest) => Promise<NextResponse>,
  collector: PerfCollector = perfCollector
): (req: NextRequest) => Promise<NextResponse> {
  return async (req: NextRequest): Promise<NextResponse> => {
    const start = performance.now();
    const url = new URL(req.url);
    try {
      const res = await handler(req);
      collector.record({
        route: url.pathname,
        method: req.method,
        statusCode: res.status,
        durationMs: performance.now() - start,
        timestamp: Date.now(),
      });
      return res;
    } catch {
      const durationMs = performance.now() - start;
      collector.record({
        route: url.pathname,
        method: req.method,
        statusCode: 500,
        durationMs,
        timestamp: Date.now(),
      });
      return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
  };
}
