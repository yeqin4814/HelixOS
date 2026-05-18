import { db } from "@/lib/db";
import packageJson from "@/package.json";

export interface HealthCheck {
  status: "ok" | "error" | "unconfigured";
  latencyMs?: number;
  message?: string;
}

export interface HealthResult {
  status: "healthy" | "degraded" | "unhealthy";
  version: string;
  uptime: number;
  checks: Record<string, HealthCheck>;
  slo?: HealthSloSummary;
}

export interface HealthSloSummary {
  status: "healthy" | "breached" | "unavailable";
  targetLatencyMs: number;
  worstLatencyMs: number;
  failingChecks: string[];
}

export interface HealthOptions {
  deep?: boolean;
  slo?: boolean;
  sloTargetLatencyMs?: number;
}

let cachedDeep: { result: HealthResult; at: number } | null = null;
const CACHE_TTL = 30_000;
const DEFAULT_SLO_TARGET_LATENCY_MS = 2000;

/** @internal test-only */
export function _resetCache() {
  cachedDeep = null;
}

async function checkDatabase(): Promise<HealthCheck> {
  const start = performance.now();
  try {
    await db.query("SELECT 1");
    return { status: "ok", latencyMs: Math.round(performance.now() - start) };
  } catch (e: unknown) {
    return {
      status: "error",
      latencyMs: Math.round(performance.now() - start),
      message: e instanceof Error ? e.message : "unknown",
    };
  }
}

function checkLLM(): HealthCheck {
  if (!process.env.OPENAI_API_KEY) {
    return { status: "unconfigured" };
  }
  return { status: "ok" };
}

async function checkPubMed(): Promise<HealthCheck> {
  const start = performance.now();
  try {
    await fetch("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi", {
      method: "HEAD",
      signal: AbortSignal.timeout(5000),
    });
    return { status: "ok", latencyMs: Math.round(performance.now() - start) };
  } catch (e: unknown) {
    return {
      status: "error",
      latencyMs: Math.round(performance.now() - start),
      message: e instanceof Error ? e.message : "unknown",
    };
  }
}

function deriveStatus(checks: Record<string, HealthCheck>): HealthResult["status"] {
  if (checks.database?.status === "error") return "unhealthy";
  const failed = Object.values(checks).some(
    (c) => c.status === "error"
  );
  return failed ? "degraded" : "healthy";
}

function normalizeOptions(options?: boolean | HealthOptions): Required<HealthOptions> {
  if (typeof options === "boolean") {
    return {
      deep: options,
      slo: false,
      sloTargetLatencyMs: DEFAULT_SLO_TARGET_LATENCY_MS,
    };
  }

  return {
    deep: options?.deep ?? false,
    slo: options?.slo ?? false,
    sloTargetLatencyMs:
      options?.sloTargetLatencyMs ?? DEFAULT_SLO_TARGET_LATENCY_MS,
  };
}

function withSloSummary(
  result: HealthResult,
  targetLatencyMs: number
): HealthResult {
  const latencyEntries = Object.entries(result.checks).filter(
    ([, check]) => typeof check.latencyMs === "number"
  );

  if (latencyEntries.length === 0) {
    return {
      ...result,
      slo: {
        status: "unavailable",
        targetLatencyMs,
        worstLatencyMs: 0,
        failingChecks: [],
      },
    };
  }

  const failingChecks = latencyEntries
    .filter(([, check]) => (check.latencyMs ?? 0) > targetLatencyMs)
    .map(([name]) => name);
  const worstLatencyMs = Math.max(
    ...latencyEntries.map(([, check]) => check.latencyMs ?? 0)
  );

  return {
    ...result,
    slo: {
      status: failingChecks.length === 0 ? "healthy" : "breached",
      targetLatencyMs,
      worstLatencyMs,
      failingChecks,
    },
  };
}

export async function checkHealth(options?: boolean | HealthOptions): Promise<HealthResult> {
  const normalized = normalizeOptions(options);

  if (normalized.deep && cachedDeep && Date.now() - cachedDeep.at < CACHE_TTL) {
    return normalized.slo
      ? withSloSummary(cachedDeep.result, normalized.sloTargetLatencyMs)
      : cachedDeep.result;
  }

  const checks: Record<string, HealthCheck> = {};
  checks.database = await checkDatabase();

  if (normalized.deep) {
    checks.llm = checkLLM();
    checks.pubmed = await checkPubMed();
  }

  const baseResult: HealthResult = {
    status: deriveStatus(checks),
    version: packageJson.version,
    uptime: Math.round(process.uptime()),
    checks,
  };

  if (normalized.deep) {
    cachedDeep = { result: baseResult, at: Date.now() };
  }

  return normalized.slo
    ? withSloSummary(baseResult, normalized.sloTargetLatencyMs)
    : baseResult;
}
