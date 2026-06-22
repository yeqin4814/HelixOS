/**
 * MEMORY RUNTIME INTEGRATION TEST
 * 
 * This test validates that the memory layer (Neo4j + Postgres episodic store + Qdrant)
 * can be accessed and written to from the application runtime.
 * 
 * RUN LOCALLY (requires Docker):
 *   RUN_MEMORY_REMOTE_INTEGRATION=1 npm test tests/integration/memory-runtime-remote.test.ts
 *   (Requires helix-memory-postgres, helix-memory-neo4j, socraticode-qdrant Docker containers running)
 * 
 * RUN REMOTELY (on Blackwell via Cloudflare tunnel):
 *   REMOTE_TEST_ENV=1 RUN_MEMORY_REMOTE_INTEGRATION=1 npm test tests/integration/memory-runtime-remote.test.ts
 */

import { describe, expect, it } from "vitest";
import { Pool } from "pg";

import { recordProtocolUploadMemoryDecision } from "@/lib/server/protocol-upload-memory";

const shouldRun = process.env.RUN_MEMORY_REMOTE_INTEGRATION === "1";
const describeIf = shouldRun ? describe : describe.skip;

describeIf("memory runtime remote integration", () => {
  it("writes protocol upload decision to Neo4j and episodic Postgres", async () => {
    process.env.MEMORY_GATEWAY_ENABLED = "true";
    process.env.MEMORY_GATEWAY_MODE = "gateway-first";
    
    // Detect if running locally (dev) or remotely (CI/prod)
    const isLocalDev = !process.env.CI && !process.env.REMOTE_TEST_ENV;
    
    process.env.MEMORY_SERVICE_TOPOLOGY = process.env.MEMORY_SERVICE_TOPOLOGY || (isLocalDev ? "local" : "cloudflare");
    process.env.QDRANT_URL = process.env.QDRANT_URL || (isLocalDev ? "http://localhost:6333" : "https://qdrant.clinivisa.com");
    process.env.NEO4J_HTTP_URL = process.env.NEO4J_HTTP_URL || (isLocalDev ? "http://localhost:7474" : "https://neo4j.clinivisa.com");
    process.env.NEO4J_USERNAME = process.env.NEO4J_USERNAME || "neo4j";
    process.env.NEO4J_PASSWORD = process.env.NEO4J_PASSWORD || "helixNeo4j2026";
    process.env.POSTGRES_EPISODIC_URL =
      process.env.POSTGRES_EPISODIC_URL || (isLocalDev 
        ? "postgres://helix:password@localhost:5436/helix_episodic?sslmode=disable"
        : "postgres://helix:password@pgvector.clinivisa.com:5432/helix_episodic?sslmode=require");

    const protocolId = `proto-${Date.now()}`;
    const sessionId = `session-${Date.now()}`;

    await recordProtocolUploadMemoryDecision({
      tenantId: "helix-e2e",
      protocolId,
      protocolTitle: "Remote Integration Protocol",
      decisionText: "Remote memory integration write",
      extractionMethod: "integration-test",
      agent: "vitest-memory-runtime",
      sessionId,
    });

    const pg = new Pool({ connectionString: process.env.POSTGRES_EPISODIC_URL });
    const pgResult = await pg.query(
      "SELECT payload FROM memory_events WHERE tenant_id = $1 AND session_id = $2 ORDER BY created_at DESC LIMIT 1",
      ["helix-e2e", sessionId]
    );
    await pg.end();

    expect(pgResult.rows.length).toBe(1);
    expect(JSON.stringify(pgResult.rows[0].payload)).toContain("Remote memory integration write");

    const authHeader = `Basic ${Buffer.from(`${process.env.NEO4J_USERNAME}:${process.env.NEO4J_PASSWORD}`).toString("base64")}`;
    const neoResponse = await fetch(`${process.env.NEO4J_HTTP_URL}/db/neo4j/tx/commit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: authHeader,
      },
      body: JSON.stringify({
        statements: [
          {
            statement:
              "MATCH (d:Decision) WHERE d.tenantId = $tenantId AND d.sessionId = $sessionId RETURN count(d) AS total",
            parameters: {
              tenantId: "helix-e2e",
              sessionId,
            },
          },
        ],
      }),
    });

    expect(neoResponse.ok).toBe(true);
    const neoBody = (await neoResponse.json()) as {
      results: Array<{ columns: string[]; data: Array<{ row: unknown[] }> }>;
      errors?: Array<{ message?: string }>;
    };

    expect((neoBody.errors || []).length).toBe(0);
    const total = Number(neoBody.results?.[0]?.data?.[0]?.row?.[0] || 0);
    expect(total).toBeGreaterThan(0);
  }, 30000);
});
