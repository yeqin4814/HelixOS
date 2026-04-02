import { beforeEach, describe, expect, it, vi } from "vitest";
import { initializeResearchDB } from "../lib/actions/research/init-db";
import {
  createNativeNotebook,
  createNativeNote,
  getNativeNote,
  listNativeNotes,
} from "../lib/actions/research/native-notebook-actions";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Native notebook actions", () => {
  beforeEach(async () => {
    await initializeResearchDB();
  });

  it("creates and lists native notes for a notebook", async () => {
    const collection = await createNativeNotebook("Pilot Notebook");
    expect(collection.success).toBe(true);
    if (!collection.success || !collection.data) throw new Error(collection.error || "No data");

    const createResult = await createNativeNote(collection.data.id, {
      title: "Pilot note",
      content: "Native notebook content",
      sourceType: "manual",
      sourceLabel: "Workbench",
    });
    expect(createResult.success).toBe(true);
    if (!createResult.success || !createResult.data) throw new Error(createResult.error || "No data");

    const listResult = await listNativeNotes(collection.data.id);
    expect(listResult.success).toBe(true);
    if (!listResult.success || !listResult.data) throw new Error(listResult.error || "No data");

    expect(listResult.data).toHaveLength(1);
    expect(listResult.data[0].title).toBe("Pilot note");
    expect(listResult.data[0].sourceType).toBe("manual");
    expect(listResult.data[0].sourceLabel).toBe("Workbench");
  });

  it("gets a native note by id", async () => {
    const collection = await createNativeNotebook("Pilot Notebook");
    expect(collection.success).toBe(true);
    if (!collection.success || !collection.data) throw new Error(collection.error || "No data");

    const createResult = await createNativeNote(collection.data.id, {
      title: "Detailed note",
      content: "Detailed native note content",
      sourceType: "upload",
      fileName: "study.pdf",
      mimeType: "application/pdf",
    });
    expect(createResult.success).toBe(true);
    if (!createResult.success || !createResult.data) throw new Error(createResult.error || "No data");

    const getResult = await getNativeNote(createResult.data.id);
    expect(getResult.success).toBe(true);
    if (!getResult.success || !getResult.data) throw new Error(getResult.error || "No data");

    expect(getResult.data.title).toBe("Detailed note");
    expect(getResult.data.fileName).toBe("study.pdf");
    expect(getResult.data.mimeType).toBe("application/pdf");
  });
});
