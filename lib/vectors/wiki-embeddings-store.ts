import { db } from '@/lib/db';
import { EmbeddingBroker } from '@/lib/vectors/embeddings';
import { v4 as uuidv4 } from 'uuid';

export interface WikiEmbedding {
  id: string;
  wikiSectionId: string;
  sectionType: 'FINDING' | 'WIKI_SECTION';
  embedding: number[];
  createdAt: Date;
}

function serializeEmbedding(embedding: number[]): string {
  return JSON.stringify(embedding);
}

function deserializeEmbedding(value: unknown): number[] {
  if (Array.isArray(value)) {
    return value.map((entry) => Number(entry));
  }

  if (typeof value === 'string') {
    const parsed = JSON.parse(value) as unknown;
    if (Array.isArray(parsed)) {
      return parsed.map((entry) => Number(entry));
    }
  }

  throw new Error('Invalid embedding payload');
}

async function resolveNotebookId(sectionId: string): Promise<string | null> {
  const rows = await db.query(
    'SELECT notebook_id FROM research_wiki_sections WHERE id = ? LIMIT 1',
    [sectionId],
  ) as Array<{ notebook_id: string }>;

  return rows[0]?.notebook_id ?? null;
}

export async function storeWikiEmbedding(
  wikiSectionId: string,
  content: string,
  type: 'FINDING' | 'WIKI_SECTION',
): Promise<{ success: boolean; embedding?: number[]; error?: string }> {
  void type;
  try {
    const notebookId = await resolveNotebookId(wikiSectionId);
    if (!notebookId) {
      return { success: false, error: 'Wiki section not found' };
    }

    const embedding = await EmbeddingBroker.generate(content);

    await db.execute(
      `INSERT INTO wiki_embeddings (id, notebook_id, section_id, embedding)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(section_id) DO UPDATE SET
         notebook_id = excluded.notebook_id,
         embedding = excluded.embedding,
         created_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`,
      [uuidv4(), notebookId, wikiSectionId, serializeEmbedding(embedding)],
    );

    return { success: true, embedding };
  } catch (error) {
    console.error('[WIKI-EMBED] Failed to store embedding:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Embedding generation failed',
    };
  }
}

export async function fetchWikiEmbedding(wikiSectionId: string): Promise<number[] | null> {
  const rows = await db.query(
    'SELECT embedding FROM wiki_embeddings WHERE section_id = ? LIMIT 1',
    [wikiSectionId],
  ) as Array<{ embedding: unknown }>;

  if (!rows[0]) {
    return null;
  }

  return deserializeEmbedding(rows[0].embedding);
}

export async function fetchAllWikiEmbeddings(
  notebookId: string,
  excludeSectionId?: string,
): Promise<Array<{ id: string; embedding: number[] }>> {
  const rows = await db.query(
    `SELECT section_id, embedding
     FROM wiki_embeddings
     WHERE notebook_id = ?
       AND (? IS NULL OR section_id != ?)`,
    [notebookId, excludeSectionId ?? null, excludeSectionId ?? null],
  ) as Array<{ section_id: string; embedding: unknown }>;

  return rows.map((row) => ({
    id: row.section_id,
    embedding: deserializeEmbedding(row.embedding),
  }));
}

export async function deleteWikiEmbedding(wikiSectionId: string): Promise<void> {
  try {
    await db.execute('DELETE FROM wiki_embeddings WHERE section_id = ?', [wikiSectionId]);
  } catch (error) {
    throw new Error(
      `Failed to delete wiki embedding for ${wikiSectionId}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}
