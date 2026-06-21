import { randomUUID } from 'crypto';

export interface MemoryEventInput {
  tenantId: string;
  sessionId: string;
  agent: string;
  eventType: 'decision' | 'finding' | 'action' | 'context' | 'synthesis';
  payload: Record<string, unknown>;
  embedding?: number[];
}

export interface MemoryEventRow {
  id: string;
  tenant_id: string;
  session_id: string;
  agent: string;
  event_type: string;
  payload: Record<string, unknown>;
  created_at: Date;
}

type PgClient = {
  query: (sql: string, params: unknown[]) => Promise<{ rows: MemoryEventRow[] }>;
};

/**
 * Repository for episodic memory events persisted in PostgreSQL.
 * Enforces multi-tenant isolation via (tenant_id, agent) composite keys.
 */
export class MemoryEventsRepository {
  constructor(private readonly client: PgClient) {}

  async recordMemoryEvent(input: MemoryEventInput): Promise<string> {
    const id = randomUUID();

    const sql = `
      INSERT INTO memory_events (id, tenant_id, session_id, agent, event_type, payload${
        input.embedding ? ', embedding' : ''
      })
      VALUES ($1, $2, $3, $4, $5, $6${input.embedding ? ', $7' : ''})
    `;

    const params = [
      id,
      input.tenantId,
      input.sessionId,
      input.agent,
      input.eventType,
      JSON.stringify(input.payload),
      ...(input.embedding ? [input.embedding] : []),
    ];

    await this.client.query(sql, params);
    return id;
  }

  async getEventsByTenant(tenantId: string, limit = 100): Promise<MemoryEventRow[]> {
    const sql = `
      SELECT id, tenant_id, session_id, agent, event_type, payload, created_at
      FROM memory_events
      WHERE tenant_id = $1
      ORDER BY created_at DESC
      LIMIT $2
    `;

    const result = await this.client.query(sql, [tenantId, limit]);
    return result.rows;
  }

  async getEventsByAgent(tenantId: string, agent: string, limit = 100): Promise<MemoryEventRow[]> {
    const sql = `
      SELECT id, tenant_id, session_id, agent, event_type, payload, created_at
      FROM memory_events
      WHERE tenant_id = $1 AND agent = $2
      ORDER BY created_at DESC
      LIMIT $3
    `;

    const result = await this.client.query(sql, [tenantId, agent, limit]);
    return result.rows;
  }

  async getEventsBySession(tenantId: string, sessionId: string): Promise<MemoryEventRow[]> {
    const sql = `
      SELECT id, tenant_id, session_id, agent, event_type, payload, created_at
      FROM memory_events
      WHERE tenant_id = $1 AND session_id = $2
      ORDER BY created_at DESC
    `;

    const result = await this.client.query(sql, [tenantId, sessionId]);
    return result.rows;
  }
}
