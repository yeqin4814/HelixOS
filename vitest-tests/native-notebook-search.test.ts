import { beforeEach, describe, expect, it, vi } from "vitest";
import { initializeResearchDB } from "../lib/actions/research/init-db";
import {
  addFindingToNotebook,
  createNativeNotebook,
  createNativeNote,
  searchNativeNotebookContent,
} from "../lib/actions/research/native-notebook-actions";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Native notebook search", () => {
  beforeEach(async () => {
    await initializeResearchDB();
  });

  it("returns notes and findings only from the active notebook", async () => {
    const active = await createNativeNotebook("Active Notebook");
    expect(active.success).toBe(true);
    if (!active.success || !active.data) throw new Error(active.error || "No data");

    const other = await createNativeNotebook("Other Notebook");
    expect(other.success).toBe(true);
    if (!other.success || !other.data) throw new Error(other.error || "No data");

    await createNativeNote(active.data.id, {
      title: "Active note",
      content: "BRCA1 signal in the active notebook",
      sourceType: "manual",
    });

    await addFindingToNotebook(active.data.id, {
      id: `finding-${active.data.id}`,
      type: "publication",
      title: "Active finding",
      source: "PubMed",
      relevance: 0.9,
      findings: "BRCA1 finding in the active notebook",
      entities: ["BRCA1"],
    });

    await createNativeNote(other.data.id, {
      title: "Other note",
      content: "BRCA1 signal in another notebook",
      sourceType: "manual",
    });

    const result = await searchNativeNotebookContent(active.data.id, "BRCA1");
    expect(result.success).toBe(true);
    if (!result.success || !result.data) throw new Error(result.error || "No data");

    expect(result.data.notes).toHaveLength(1);
    expect(result.data.notes[0].title).toBe("Active note");
    expect(result.data.findings).toHaveLength(1);
    expect(result.data.findings[0].title).toBe("Active finding");
  });
});
