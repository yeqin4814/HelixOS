import { createHash } from "node:crypto";
import { Pool } from "pg";

import { createMemoryGateway } from "@/packages/core/agents/src/memory/gateway";
import { createNeo4jAdapter } from "@/packages/core/agents/src/memory/adapters/neo4j-adapter";
import { createQdrantAdapter } from "@/packages/core/agents/src/memory/adapters/qdrant-adapter";
import type { MemoryGateway } from "@/packages/core/agents/src/memory/types";
import { MemoryEventsRepository } from "@/packages/core/db/src/repositories/memory-events-repository";

type GatewayMode = "legacy-only" | "dual-write" | "gateway-first";
type MemoryServiceTopology = "cloudflare" | "localhost";

type RecordProtocolUploadMemoryDecisionInput = {
  tenantId: string;
  protocolId: string;
  protocolTitle: string;
  decisionText: string;
  extractionMethod: string;
  agent: string;
  sessionId: string;
};

function createNoopLegacyGateway(): MemoryGateway {
  return {
    async upsertMemoryNode(input) {
      return { memoryId: input.idempotencyKey };
    },
    async searchMemory() {
      return { results: [] };
    },
    async traverseMemory() {
      return { path: [] };
    },
    async recordDecision() {
      return;
    },
    async getStats() {
      return { totalNodes: 0, totalEdges: 0 };
    },
  };
}

function toGatewayMode(raw: string | undefined): GatewayMode {
  if (raw === "legacy-only" || raw === "dual-write" || raw === "gateway-first") {
    return raw;
  }
  return "gateway-first";
}

function resolveMemoryTopology(): MemoryServiceTopology {
  const raw = (process.env.MEMORY_SERVICE_TOPOLOGY || "").trim().toLowerCase();
  if (raw === "localhost") return "localhost";
  return "cloudflare";
}

function defaultQdrantUrl(topology: MemoryServiceTopology): string {
  if (topology === "localhost") {
    return "http://localhost:6333";
  }
  return "https://qdrant.clinivisa.com";
}

function defaultNeo4jHttpUrl(topology: MemoryServiceTopology): string {
  if (topology === "localhost") {
    return "http://localhost:7474";
  }
  return "https://neo4j.clinivisa.com";
}

function defaultPostgresUrl(topology: MemoryServiceTopology): string {
  if (topology === "localhost") {
    return "postgres://helix:password@localhost:5436/helix_episodic";
  }
  return "postgres://helix:password@pgvector.clinivisa.com:5432/helix_episodic?sslmode=require";
}

function resolvePostgresConnectionString(
  raw: string | undefined,
  topology: MemoryServiceTopology
): string {
  if (!raw || raw.trim().length === 0) {
    return defaultPostgresUrl(topology);
  }

  const trimmed = raw.trim();
  if (trimmed.startsWith("postgres://") || trimmed.startsWith("postgresql://")) {
    return trimmed;
  }

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    const parsed = new URL(trimmed);
    const username =
      process.env.POSTGRES_EPISODIC_USER ||
      process.env.PGVECTOR_USERNAME ||
      "helix";
    const password =
      process.env.POSTGRES_EPISODIC_PASSWORD ||
      process.env.PGVECTOR_PASSWORD ||
      "password";
    const database =
      process.env.POSTGRES_EPISODIC_DB ||
      (parsed.pathname && parsed.pathname !== "/" ? parsed.pathname.slice(1) : "helix_episodic");
    const port =
      process.env.POSTGRES_EPISODIC_PORT ||
      process.env.PGVECTOR_PORT ||
      "5432";
    const sslMode = process.env.POSTGRES_EPISODIC_SSLMODE || "require";

    return `postgres://${encodeURIComponent(username)}:${encodeURIComponent(password)}@${parsed.hostname}:${port}/${database}?sslmode=${sslMode}`;
  }

  return trimmed;
}

function toNeo4jHttpBase(raw: string | undefined): string | null {
  if (!raw || raw.trim().length === 0) return null;

  if (raw.startsWith("http://") || raw.startsWith("https://")) {
    return raw.replace(/\/$/, "");
  }

  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "bolt:") {
      const host = parsed.hostname;
      return `http://${host}:7474`;
    }
    return null;
  } catch {
    return null;
  }
}

function createEmbeddingVector(input: string, dimensions = 16): number[] {
  const vectors: number[] = [];
  for (let i = 0; i < dimensions; i += 1) {
    const digest = createHash("sha256").update(`${input}:${i}`).digest();
    const value = (digest.readUInt16BE(0) % 2000) / 1000 - 1;
    vectors.push(value);
  }
  return vectors;
}

function createNeo4jHttpDriver(baseUrl: string, username: string, password: string) {
  const authHeader = `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`;
  const txUrl = `${baseUrl}/db/neo4j/tx/commit`;

  return {
    async executeQuery(query: string, params: Record<string, unknown>) {
      const response = await fetch(txUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authHeader,
        },
        body: JSON.stringify({
          statements: [
            {
              statement: query,
              parameters: params,
            },
          ],
        }),
      });

      if (!response.ok) {
        throw new Error(`Neo4j HTTP query failed (${response.status})`);
      }

      const body = (await response.json()) as {
        results?: Array<{ columns: string[]; data: Array<{ row: unknown[] }> }>;
        errors?: Array<{ message?: string }>;
      };

      if (body.errors && body.errors.length > 0) {
        throw new Error(body.errors[0]?.message || "Neo4j query error");
      }

      const result = body.results?.[0];
      const columns = result?.columns || [];
      const data = result?.data || [];

      return {
        records: data.map((entry) => ({
          get: (key: string) => {
            const idx = columns.indexOf(key);
            return idx >= 0 ? entry.row[idx] : undefined;
          },
        })),
      };
    },

    async verifyConnectivity() {
      await this.executeQuery("RETURN 1 AS ok", {});
    },
  };
}

function createQdrantHttpClient(baseUrl: string) {
  const safeBase = baseUrl.replace(/\/$/, "");
  const ensuredCollections = new Set<string>();

  async function ensureCollection(collectionName: string, vectorSize: number): Promise<void> {
    if (ensuredCollections.has(collectionName)) return;

    const response = await fetch(`${safeBase}/collections/${collectionName}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vectors: {
          size: vectorSize,
          distance: "Cosine",
        },
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      if (response.status === 409 && text.includes("already exists")) {
        ensuredCollections.add(collectionName);
        return;
      }
      throw new Error(`Qdrant collection ensure failed (${response.status}): ${text}`);
    }

    ensuredCollections.add(collectionName);
  }

  return {
    async upsert(collectionName: string, points: any[]) {
      const vectorSize = Number(points?.[0]?.vector?.length || 0);
      if (vectorSize <= 0) {
        throw new Error("Qdrant upsert requires non-empty vector payload");
      }

      await ensureCollection(collectionName, vectorSize);

      const response = await fetch(`${safeBase}/collections/${collectionName}/points?wait=true`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ points }),
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Qdrant upsert failed (${response.status}): ${text}`);
      }
      return response.json();
    },

    async search(collectionName: string, vector: number[], limit: number, filters?: any) {
      const response = await fetch(`${safeBase}/collections/${collectionName}/points/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vector, limit, filter: filters }),
      });
      if (!response.ok) {
        throw new Error(`Qdrant search failed (${response.status})`);
      }
      const body = (await response.json()) as { result?: unknown[] };
      return body.result || [];
    },

    async delete(collectionName: string, pointIds: string[]) {
      const response = await fetch(`${safeBase}/collections/${collectionName}/points/delete?wait=true`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ points: pointIds }),
      });
      if (!response.ok) {
        throw new Error(`Qdrant delete failed (${response.status})`);
      }
      return response.json();
    },
  };
}

let pool: Pool | null = null;
let cachedGateway: MemoryGateway | null = null;

function getPostgresPool(): Pool {
  if (!pool) {
    const topology = resolveMemoryTopology();
    pool = new Pool({
      connectionString: resolvePostgresConnectionString(process.env.POSTGRES_EPISODIC_URL, topology),
      max: 2,
    });
  }
  return pool;
}

function createModernGateway(): MemoryGateway {
  const topology = resolveMemoryTopology();
  const qdrantUrl = process.env.QDRANT_URL || defaultQdrantUrl(topology);
  const neo4jBase =
    toNeo4jHttpBase(process.env.NEO4J_HTTP_URL) ||
    toNeo4jHttpBase(process.env.NEO4J_URL) ||
    defaultNeo4jHttpUrl(topology);
  const neo4jUser = process.env.NEO4J_USERNAME || "neo4j";
  const neo4jPassword = process.env.NEO4J_PASSWORD || "helixNeo4j2026";

  const qdrantAdapter = createQdrantAdapter(createQdrantHttpClient(qdrantUrl), {
    async embed(text: string) {
      return createEmbeddingVector(text);
    },
  });

  const neo4jAdapter = createNeo4jAdapter(createNeo4jHttpDriver(neo4jBase, neo4jUser, neo4jPassword));
  const eventsRepo = new MemoryEventsRepository(getPostgresPool());

  return {
    async upsertMemoryNode(input) {
      return qdrantAdapter.upsertMemoryNode(input);
    },
    async searchMemory(input) {
      return qdrantAdapter.searchMemory(input);
    },
    async traverseMemory(input) {
      return neo4jAdapter.traverseMemory(input);
    },
    async recordDecision(input) {
      await Promise.all([
        neo4jAdapter.recordDecision(input),
        eventsRepo.recordMemoryEvent({
          tenantId: input.tenantId,
          sessionId: input.sessionId,
          agent: input.agent,
          eventType: "decision",
          payload: {
            decisionText: input.decisionText,
            confidence: input.confidence ?? 0.5,
          },
        }),
      ]);
    },
    async getStats(input) {
      return neo4jAdapter.getStats(input);
    },
  };
}

function getGateway(): MemoryGateway {
  if (!cachedGateway) {
    const mode = toGatewayMode(process.env.MEMORY_GATEWAY_MODE);
    cachedGateway = createMemoryGateway({
      mode,
      legacy: createNoopLegacyGateway(),
      gateway: createModernGateway(),
    });
  }

  return cachedGateway;
}

export async function recordProtocolUploadMemoryDecision(
  input: RecordProtocolUploadMemoryDecisionInput
): Promise<void> {
  if (process.env.MEMORY_GATEWAY_ENABLED === "false") {
    return;
  }

  const gateway = getGateway();
  const idempotencyKey = `protocol:${input.protocolId}:decision`;

  try {
    await gateway.upsertMemoryNode({
      tenantId: input.tenantId,
      idempotencyKey,
      nodeType: "protocol-upload",
      label: input.protocolTitle,
      content: input.decisionText,
      metadata: {
        protocolId: input.protocolId,
        extractionMethod: input.extractionMethod,
      },
    });
  } catch (error) {
    // Semantic store should not block durable decision recording.
    console.warn("[protocol-upload-memory] Qdrant upsert failed; continuing with decision recording", error);
  }

  await gateway.recordDecision({
    tenantId: input.tenantId,
    sessionId: input.sessionId,
    agent: input.agent,
    decisionText: `${input.protocolTitle}: ${input.decisionText}`,
    confidence: 0.8,
  });
}
