import { db, ensureResearchSchema } from "@/packages/core/db"
import { WikiSection, GraphEdge } from "@/types/research"
import { v4 as uuidv4 } from "uuid"

interface NotebookManifestRow {
    intent_manifest: string | null;
}

interface NotebookRow {
    id: string;
    name: string;
    description: string | null;
    intent_manifest: string | null;
}

interface FindingSummaryRow {
    id: string;
    title: string;
    findings: string | null;
}

/**
 * WikiRepository handles all database persistence for the Research Wiki.
 * Implements Dependency Inversion by isolating DB logic from Business/AI logic.
 */
export const WikiRepository = {
  async getNotebookManifest(notebookId: string) {
    return await db.query("SELECT intent_manifest FROM research_notebooks WHERE id = ?", [notebookId]) as any as NotebookManifestRow[];
  },
  
  async getNotebook(notebookId: string) {
    await ensureResearchSchema(db);
    const results = await db.query("SELECT * FROM research_notebooks WHERE id = ?", [notebookId]) as any as NotebookRow[];
    return results[0] || null;
  },

  async getWikiSections(notebookId: string): Promise<WikiSection[]> {
    return await db.query("SELECT * FROM research_wiki_sections WHERE notebook_id = ?", [notebookId]) as any as WikiSection[];
  },

  async getFindings(notebookId: string) {
    return await db.query("SELECT id, title, findings FROM research_findings WHERE notebook_id = ?", [notebookId]) as any as FindingSummaryRow[];
  },

  async updateSection(notebookId: string, sectionId: string, data: Partial<WikiSection>) {
    return await db.execute(
      `UPDATE research_wiki_sections 
       SET title = ?, content = ?, source_ids = ?, agent_id = ?, 
           synthesis_type = ?, confidence_score = ?, uncertainty_notes = ?, reasoning = ?,
           updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
       WHERE id = ? AND notebook_id = ?`,
      [
        data.title,
        data.content,
        JSON.stringify(data.sourceIds),
        data.agentId,
        data.sectionType || 'SUMMARY',
        data.confidenceScore || 100,
        data.uncertaintyNotes || null,
        data.reasoning || null,
        sectionId,
        notebookId
      ]
    );
  },

  async createSection(notebookId: string, data: Partial<WikiSection>) {
    const id = data.id || `wiki_${uuidv4().substring(0, 8)}`;
    await db.execute(
      `INSERT INTO research_wiki_sections (
          id, notebook_id, title, content, source_ids, agent_id, 
          synthesis_type, confidence_score, uncertainty_notes, reasoning
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        notebookId,
        data.title,
        data.content,
        JSON.stringify(data.sourceIds),
        data.agentId,
        data.sectionType || 'SUMMARY',
        data.confidenceScore || 100,
        data.uncertaintyNotes || null,
        data.reasoning || null
      ]
    );
    return id;
  },

  async deleteSection(sectionId: string) {
    return await db.execute("DELETE FROM research_wiki_sections WHERE id = ?", [sectionId]);
  },

  async updateNotebookTimestamp(notebookId: string) {
    return await db.execute("UPDATE research_notebooks SET updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) WHERE id = ?", [notebookId]);
  },

  async createGraphEdge(notebookId: string, edge: Partial<GraphEdge>) {
    const edgeId = edge.id || `edge_${uuidv4().substring(0, 8)}`;
    return await db.execute(
      `INSERT OR IGNORE INTO research_kg_edges (id, notebook_id, from_id, to_id, role, confidence)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [edgeId, notebookId, edge.source, edge.target, edge.type || 'SIMILAR', edge.weight || 0.8]
    );
  }
};
