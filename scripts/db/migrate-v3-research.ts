import { db } from "../../lib/db";

async function migrate() {
  console.log("Running Migration V3: Adding reasoning column to wiki sections...");
  
  try {
    // Add reasoning column
    await db.execute(`
      ALTER TABLE research_wiki_sections 
      ADD COLUMN reasoning TEXT;
    `);
    
    console.log("Migration V3 successful.");
  } catch (error) {
    // Column might already exist
    console.error("Migration V3 failed or already applied:", error);
  }
}

migrate();
