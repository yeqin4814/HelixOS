import { beforeEach, describe, expect, it, vi } from "vitest";
import { LocalDB } from "../lib/db/local";
import { initializeResearchDB } from "../lib/actions/research/init-db";
import {
  createNativeCollection,
  createNativeNote,
  getNativeNote,
  listNativeNotes,
  searchNativeNotes,
} from "../lib/actions/research/native-notebook-actions";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

async function clearNativeNotebookTables() {
  const db = new LocalDB();
  await db.execute("DELETE FROM research_notes");
  await db.execute("DELETE FROM research_findings");
  await db.execute("DELETE FROM research_collections");
}

describe("Native notebook actions", () => {
  beforeEach(async () => {
    await initializeResearchDB();
    await clearNativeNotebookTables();
  });

  it("creates, lists, searches, and fetches notes within a collection", async () => {
    const collection = await createNativeCollection("Pilot Collection");
    expect(collection.success).toBe(true);
    if (!collection.success) throw new Error(collection.error);

    const first = await createNativeNote(collection.data.id, {
      title: "Alpha note",
      content: "Active collection alpha signal with BRCA1 mutation",
      sourceType: "manual",
      sourceLabel: "Clinician entry",
    });
    expect(first.success).toBe(true);
    if (!first.success) throw new Error(first.error);

    const second = await createNativeNote(collection.data.id, {
      title: "Beta note",
      content: "Inactive collection beta content",
      sourceType: "upload",
      fileName: "beta.pdf",
    });
    expect(second.success).toBe(true);
    if (!second.success) throw new Error(second.error);

    const listed = await listNativeNotes(collection.data.id);
    expect(listed.success).toBe(true);
    if (!listed.success) throw new Error(listed.error);
    expect(listed.data).toHaveLength(2);

    const searched = await searchNativeNotes(collection.data.id, "BRCA1");
    expect(searched.success).toBe(true);
    if (!searched.success) throw new Error(searched.error);
    expect(searched.data.notes).toHaveLength(1);
    expect(searched.data.notes[0].title).toBe("Alpha note");

    const otherCollection = await createNativeCollection("Other Collection");
    expect(otherCollection.success).toBe(true);
    if (!otherCollection.success) throw new Error(otherCollection.error);

    await createNativeNote(otherCollection.data.id, {
      title: "Gamma note",
      content: "BRCA1 should not leak outside the active collection",
      sourceType: "manual",
    });

    const scoped = await searchNativeNotes(collection.data.id, "BRCA1");
    expect(scoped.success).toBe(true);
    if (!scoped.success) throw new Error(scoped.error);
    expect(scoped.data.notes).toHaveLength(1);
    expect(scoped.data.notes[0].title).toBe("Alpha note");

    const note = await getNativeNote(first.data.id);
    expect(note.success).toBe(true);
    if (!note.success) throw new Error(note.error);
    expect(note.data.title).toBe("Alpha note");
    expect(note.data.content).toContain("BRCA1");
  });
});
