import { describe, it, expect } from "vitest";
import { initializeResearchDB } from "../lib/actions/research/init-db";
import { LocalDB } from "../lib/db/local";

describe("Native Research DB Initialization", () => {
    it("should successfully initialize research tables", async () => {
        const result = await initializeResearchDB();
        expect(result.success).toBe(true);
        
        const db = new LocalDB();
        const tables = await db.query("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('research_collections', 'research_findings', 'research_notes')");
        expect(tables.length).toBe(3);
    });
});
