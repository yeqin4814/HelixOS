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
}

let cachedDeep: { result: HealthResult; at: number } | null = null;
const CACHE_TTL = 30_000;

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

export async function checkHealth(deep = false): Promise<HealthResult> {
  if (deep && cachedDeep && Date.now() - cachedDeep.at < CACHE_TTL) {
    return cachedDeep.result;
  }

  const checks: Record<string, HealthCheck> = {};
  checks.database = await checkDatabase();

  if (deep) {
    checks.llm = checkLLM();
    checks.pubmed = await checkPubMed();
  }

  const result: HealthResult = {
    status: deriveStatus(checks),
    version: packageJson.version,
    uptime: Math.round(process.uptime()),
    checks,
  };

  if (deep) {
    cachedDeep = { result, at: Date.now() };
  }

  return result;
}
