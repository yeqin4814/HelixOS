import { beforeEach, describe, expect, it, vi } from "vitest";
import { initializeResearchDB } from "../lib/actions/research/init-db";
import {
  addFindingToNativeCollection,
  createNativeCollection,
  createNativeNote,
  searchNativeCollectionContent,
} from "../lib/actions/research/native-notebook-actions";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Native notebook search", () => {
  beforeEach(async () => {
    await initializeResearchDB();
  });

  it("returns notes and findings only from the active collection", async () => {
    const active = await createNativeCollection("Active Collection");
    expect(active.success).toBe(true);
    if (!active.success) throw new Error(active.error);

    const other = await createNativeCollection("Other Collection");
    expect(other.success).toBe(true);
    if (!other.success) throw new Error(other.error);

    await createNativeNote(active.data.id, {
      title: "Active note",
      content: "BRCA1 signal in the active collection",
      sourceType: "manual",
    });

    await addFindingToNativeCollection(active.data.id, {
      id: `finding-${active.data.id}`,
      type: "publication",
      title: "Active finding",
      source: "PubMed",
      relevance: 0.9,
      findings: "BRCA1 finding in the active collection",
      entities: ["BRCA1"],
    });

    await createNativeNote(other.data.id, {
      title: "Other note",
      content: "BRCA1 signal in another collection",
      sourceType: "manual",
    });

    const result = await searchNativeCollectionContent(active.data.id, "BRCA1");
    expect(result.success).toBe(true);
    if (!result.success) throw new Error(result.error);

    expect(result.data.notes).toHaveLength(1);
    expect(result.data.notes[0].title).toBe("Active note");
    expect(result.data.findings).toHaveLength(1);
    expect(result.data.findings[0].title).toBe("Active finding");
  });
});
