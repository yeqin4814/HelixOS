import Database from 'better-sqlite3';

export interface MigrationResult {
  success: boolean;
  version: number;
  error?: string;
}

/**
 * Migration v2: Add verification_status, verification_history, created_at to research_wiki_sections.
 * Also creates wiki_embeddings table for semantic similarity caching.
 */
export function migrateV2WikiSections(db: Database.Database): MigrationResult {
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS schema_version (
        id INTEGER PRIMARY KEY DEFAULT 1,
        version INTEGER NOT NULL DEFAULT 1,
        updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      );
      INSERT OR IGNORE INTO schema_version (id, version) VALUES (1, 1);
    `);

    const row = db.prepare('SELECT version FROM schema_version WHERE id = 1').get() as { version: number } | undefined;
    const currentVersion = row?.version ?? 1;

    if (currentVersion >= 2) {
      return { success: true, version: currentVersion };
    }

    const addColumns = [
      `ALTER TABLE research_wiki_sections ADD COLUMN verification_status TEXT DEFAULT 'PENDING'`,
      `ALTER TABLE research_wiki_sections ADD COLUMN verification_history TEXT DEFAULT '[]'`,
      `ALTER TABLE research_wiki_sections ADD COLUMN created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`,
    ];

    for (const sql of addColumns) {
      try {
        db.exec(sql);
      } catch (err: any) {
        if (!err.message?.includes('duplicate column name')) {
          throw err;
        }
      }
    }

    db.exec(`UPDATE research_wiki_sections SET created_at = updated_at WHERE created_at IS NULL`);

    db.exec(`
      CREATE TABLE IF NOT EXISTS wiki_embeddings (
        id TEXT PRIMARY KEY,
        notebook_id TEXT NOT NULL,
        section_id TEXT NOT NULL,
        embedding TEXT NOT NULL,
        model TEXT NOT NULL DEFAULT 'text-embedding-3-small',
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
        FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE,
        FOREIGN KEY (section_id) REFERENCES research_wiki_sections(id) ON DELETE CASCADE
      )
    `);

    db.prepare("UPDATE schema_version SET version = 2, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = 1").run();

    return { success: true, version: 2 };
  } catch (error: any) {
    return { success: false, version: 1, error: error.message };
  }
}