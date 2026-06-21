import type { MemoryGateway, SearchMemoryInput } from '../types';

type Neo4jDriver = {
  executeQuery: (
    query: string,
    params: Record<string, unknown>,
  ) => Promise<{
    records: Array<{ get: (key: string) => any }>;
  }>;
  verifyConnectivity: () => Promise<void>;
};

/**
 * Neo4j relationship graph adapter for memory gateway.
 * Handles graph traversal, entity relationships, and path discovery.
 * Multi-tenant via node labels and parameter binding.
 */
export function createNeo4jAdapter(driver: Neo4jDriver): MemoryGateway {
  return {
    async upsertMemoryNode(input) {
      // Neo4j upsert handled separately via graph mutation service
      // This adapter focuses on read operations (traversal, search)
      return { memoryId: input.idempotencyKey };
    },

    async searchMemory(input: SearchMemoryInput) {
      try {
        // Full-text search on node labels and properties
        const query = `
          MATCH (n)
          WHERE (n:Decision OR n:Finding OR n:Action)
          AND n.tenantId = $tenantId
          AND (
            n.label CONTAINS $query
            OR n.content CONTAINS $query
          )
          RETURN n.id AS id, n.label AS label, n.nodeType AS nodeType, 
                 n.content AS content LIMIT $topK
        `;

        const result = await driver.executeQuery(query, {
          tenantId: input.tenantId,
          query: input.query,
          topK: input.topK || 10,
        });

        return {
          results: result.records.map((record) => ({
            id: record.get('id'),
            label: record.get('label'),
            nodeType: record.get('nodeType'),
            content: record.get('content'),
          })),
        };
      } catch (error) {
        console.error(`[NEO4J] Failed to search memory: ${error}`);
        throw error;
      }
    },

    async traverseMemory(input) {
      try {
        // Depth-limited path traversal from start node
        const depth = Math.min(input.depth || 3, 5); // Max 5 hops

        const query = `
          MATCH path = (start)-[*0..${depth}]-(end)
          WHERE start.id = $startNodeId
          AND start.tenantId = $tenantId
          WITH path, length(path) AS pathLength
          ORDER BY pathLength ASC
          RETURN [node IN nodes(path) | {id: node.id, label: node.label, nodeType: node.nodeType}] AS pathNodes
          LIMIT 1
        `;

        const result = await driver.executeQuery(query, {
          tenantId: input.tenantId,
          startNodeId: input.startNodeId,
        });

        if (result.records.length === 0) {
          return { path: [] };
        }

        return {
          path: result.records[0].get('pathNodes') || [],
        };
      } catch (error) {
        console.error(`[NEO4J] Failed to traverse memory: ${error}`);
        throw error;
      }
    },

    async recordDecision(input) {
      try {
        // Create decision node and link to session context
        const query = `
          CREATE (d:Decision {
            id: randomUUID(),
            tenantId: $tenantId,
            sessionId: $sessionId,
            agent: $agent,
            decisionText: $decisionText,
            confidence: $confidence,
            createdAt: datetime()
          })
          RETURN d.id AS decisionId
        `;

        const result = await driver.executeQuery(query, {
          tenantId: input.tenantId,
          sessionId: input.sessionId,
          agent: input.agent,
          decisionText: input.decisionText,
          confidence: input.confidence ?? 0.5,
        });

        if (result.records.length > 0) {
          console.debug(`[NEO4J] Recorded decision: ${result.records[0].get('decisionId')}`);
        }
      } catch (error) {
        console.error(`[NEO4J] Failed to record decision: ${error}`);
        throw error;
      }
    },

    async getStats(input) {
      try {
        // Count nodes and relationships for tenant
        const query = `
          MATCH (n)
          WHERE n.tenantId = $tenantId
          MATCH (r)-[e]-(q)
          WHERE r.tenantId = $tenantId
          AND q.tenantId = $tenantId
          RETURN count(DISTINCT n) AS totalNodes, count(DISTINCT e) AS totalEdges
        `;

        const result = await driver.executeQuery(query, {
          tenantId: input.tenantId,
        });

        if (result.records.length > 0) {
          const record = result.records[0];
          return {
            totalNodes: record.get('totalNodes') ?? 0,
            totalEdges: record.get('totalEdges') ?? 0,
          };
        }

        return { totalNodes: 0, totalEdges: 0 };
      } catch (error) {
        console.error(`[NEO4J] Failed to get stats: ${error}`);
        return { totalNodes: 0, totalEdges: 0 };
      }
    },
  };
}
