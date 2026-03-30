import { beforeEach, describe, expect, it, vi } from "vitest";
import { LocalDB } from "../lib/db/local";
import { initializeResearchDB } from "../lib/actions/research/init-db";
import { createNativeCollection, listNativeNotes } from "../lib/actions/research/native-notebook-actions";
import { ingestFileAction, ingestUrlAction } from "../lib/actions/research/ingestion-actions";

const addResearchNoteActionMock = vi.hoisted(() => vi.fn().mockResolvedValue({ success: true, data: { id: "legacy-note" } }));

vi.mock("../lib/actions/research/notebook-actions", () => ({
  addResearchNoteAction: addResearchNoteActionMock,
}));

vi.mock("../lib/agent/nexus-provider", () => ({
  NexusProvider: class {
    callMedicalTool = vi.fn().mockResolvedValue(
      JSON.stringify({
        title: "PubMed Native Ingestion",
        abstract: "Native ingestion content from PubMed.",
      })
    );
    callNotebookTool = vi.fn();
  },
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

async function clearNativeNotebookTables() {
  const db = new LocalDB();
  await db.execute("DELETE FROM research_notes");
  await db.execute("DELETE FROM research_findings");
  await db.execute("DELETE FROM research_collections");
}

describe("Research ingestion actions", () => {
  beforeEach(async () => {
    addResearchNoteActionMock.mockClear();
    await initializeResearchDB();
    await clearNativeNotebookTables();
  });

  it("stores uploaded files as native notes in the active collection", async () => {
    const collection = await createNativeCollection("File Collection");
    expect(collection.success).toBe(true);
    if (!collection.success) throw new Error(collection.error);

    const payload = Buffer.from("Native notebook file ingestion content", "utf-8").toString("base64");
    const response = await ingestFileAction(collection.data.id, "brief.txt", payload);

    expect(response.success).toBe(true);
    expect(addResearchNoteActionMock).not.toHaveBeenCalled();

    const notes = await listNativeNotes(collection.data.id);
    expect(notes.success).toBe(true);
    if (!notes.success) throw new Error(notes.error);

    expect(notes.data).toHaveLength(1);
    expect(notes.data[0].title).toBe("Document: brief.txt");
    expect(notes.data[0].content).toContain("Native notebook file ingestion content");
    expect(notes.data[0].sourceType).toBe("upload");
  });

  it("stores PubMed urls as native notes in the active collection", async () => {
    const collection = await createNativeCollection("URL Collection");
    expect(collection.success).toBe(true);
    if (!collection.success) throw new Error(collection.error);

    const response = await ingestUrlAction(collection.data.id, "https://pubmed.ncbi.nlm.nih.gov/pmid:12345/");

    expect(response.success).toBe(true);
    expect(addResearchNoteActionMock).not.toHaveBeenCalled();

    const notes = await listNativeNotes(collection.data.id);
    expect(notes.success).toBe(true);
    if (!notes.success) throw new Error(notes.error);

    expect(notes.data).toHaveLength(1);
    expect(notes.data[0].title).toBe("PubMed Native Ingestion");
    expect(notes.data[0].content).toContain("Native ingestion content from PubMed.");
    expect(notes.data[0].sourceType).toBe("url");
  });
});
