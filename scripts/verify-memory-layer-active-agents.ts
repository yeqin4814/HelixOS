import { Pool } from "pg";

import { recordProtocolUploadMemoryDecision } from "@/lib/server/protocol-upload-memory";

type AgentName = "Policy" | "Quality" | "Access" | "KPI" | "Brokerage" | "Scientific";

const ACTIVE_AGENTS: AgentName[] = ["Policy", "Quality", "Access", "KPI", "Brokerage", "Scientific"];

type VerificationRow = {
  agent: AgentName;
  sessionId: string;
  postgres: boolean;
  neo4j: boolean;
  error?: string;
};

function applyDefaultEnv(): void {
  process.env.MEMORY_GATEWAY_ENABLED = process.env.MEMORY_GATEWAY_ENABLED || "true";
  process.env.MEMORY_GATEWAY_MODE = process.env.MEMORY_GATEWAY_MODE || "gateway-first";
  process.env.MEMORY_SERVICE_TOPOLOGY = process.env.MEMORY_SERVICE_TOPOLOGY || "cloudflare";

  process.env.QDRANT_URL = process.env.QDRANT_URL || "https://qdrant.clinivisa.com";
  process.env.NEO4J_HTTP_URL = process.env.NEO4J_HTTP_URL || "https://neo4j.clinivisa.com";
  process.env.NEO4J_USERNAME = process.env.NEO4J_USERNAME || "neo4j";
  process.env.NEO4J_PASSWORD = process.env.NEO4J_PASSWORD || "helixNeo4j2026";

  // Postgres requires TCP transport. The default expects an SSH forward to Blackwell.
  process.env.POSTGRES_EPISODIC_URL =
    process.env.POSTGRES_EPISODIC_URL ||
    "postgres://helix:password@127.0.0.1:15436/helix_episodic?sslmode=disable";
}

async function verifyAgentWrite(
  agent: AgentName,
  tenantId: string,
  runId: string,
  pg: Pool,
  authHeader: string
): Promise<VerificationRow> {
  const sessionId = `${runId}-${agent.toLowerCase()}`;
  const protocolId = `proto-${runId}-${agent.toLowerCase()}`;

  try {
    await recordProtocolUploadMemoryDecision({
      tenantId,
      protocolId,
      protocolTitle: `${agent} Agent Protocol`,
      decisionText: `Memory E2E verification for ${agent}`,
      extractionMethod: "active-agent-e2e",
      agent,
      sessionId,
    });

    const pgResult = await pg.query(
      `SELECT payload
         FROM memory_events
        WHERE tenant_id = $1 AND session_id = $2 AND agent = $3
        ORDER BY created_at DESC
        LIMIT 1`,
      [tenantId, sessionId, agent]
    );
    const postgresOk = pgResult.rows.length === 1;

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
              "MATCH (d:Decision) WHERE d.tenantId = $tenantId AND d.sessionId = $sessionId AND d.agent = $agent RETURN count(d) AS total",
            parameters: { tenantId, sessionId, agent },
          },
        ],
      }),
    });

    let neo4jOk = false;
    if (neoResponse.ok) {
      const neoBody = (await neoResponse.json()) as {
        results?: Array<{ data?: Array<{ row?: unknown[] }> }>;
        errors?: Array<{ message?: string }>;
      };
      const total = Number(neoBody.results?.[0]?.data?.[0]?.row?.[0] ?? 0);
      neo4jOk = (neoBody.errors || []).length === 0 && total > 0;
    }

    return { agent, sessionId, postgres: postgresOk, neo4j: neo4jOk };
  } catch (error) {
    return {
      agent,
      sessionId,
      postgres: false,
      neo4j: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

async function run(): Promise<void> {
  applyDefaultEnv();

  const tenantId = process.env.MEMORY_E2E_TENANT_ID || "helix-e2e";
  const runId = `agents-${Date.now()}`;

  const authHeader = `Basic ${Buffer.from(`${process.env.NEO4J_USERNAME}:${process.env.NEO4J_PASSWORD}`).toString("base64")}`;
  const pg = new Pool({ connectionString: process.env.POSTGRES_EPISODIC_URL });

  const rows: VerificationRow[] = [];
  for (const agent of ACTIVE_AGENTS) {
    rows.push(await verifyAgentWrite(agent, tenantId, runId, pg, authHeader));
  }

  await pg.end();

  console.log("\nMemory layer active-agent E2E matrix");
  for (const row of rows) {
    const status = row.postgres && row.neo4j ? "PASS" : "FAIL";
    console.log(
      `${status} | ${row.agent.padEnd(10)} | postgres=${row.postgres} neo4j=${row.neo4j} | session=${row.sessionId}${row.error ? ` | error=${row.error}` : ""}`
    );
  }

  const failures = rows.filter((row) => !(row.postgres && row.neo4j));
  if (failures.length > 0) {
    process.exitCode = 1;
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
