import { beforeEach, describe, expect, it, vi } from "vitest";

const { createNativeNoteMock, callNotebookToolMock, callMedicalToolMock, extractRawTextMock } = vi.hoisted(() => ({
  createNativeNoteMock: vi.fn(),
  callNotebookToolMock: vi.fn(),
  callMedicalToolMock: vi.fn(),
  extractRawTextMock: vi.fn(),
}));

vi.mock("@/lib/actions/research/native-notebook-actions", () => ({
  createNativeNote: createNativeNoteMock,
}));

vi.mock("@/lib/agent/nexus-provider", () => ({
  NexusProvider: class {
    callNotebookTool = callNotebookToolMock;
    callMedicalTool = callMedicalToolMock;
  },
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("mammoth", () => ({
  default: {
    extractRawText: extractRawTextMock,
  },
}));

vi.mock("pdf-parse", () => ({
  PDFParse: class {
    async getText() {
      return { text: "Mock PDF text" };
    }

    async destroy() {}
  },
}));

import { ingestFileAction, ingestUrlAction } from "../lib/actions/research/ingestion-actions";

describe("Research ingestion actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    callNotebookToolMock.mockResolvedValue(JSON.stringify({ content: "Scraped web content" }));
    callMedicalToolMock.mockResolvedValue(JSON.stringify({ abstract: "PubMed abstract", title: "PubMed title" }));
    createNativeNoteMock.mockResolvedValue({
      success: true,
      data: {
        id: "note_1",
        title: "Persisted note",
      },
    });
  });

  it("persists file ingestion into the native notebook model", async () => {
    extractRawTextMock.mockResolvedValue({
      value: "Native doc text",
    });

    const result = await ingestFileAction("collection_1", "study.docx", "ZmFrZQ==");

    expect(result.success).toBe(true);
    expect(createNativeNoteMock).toHaveBeenCalledWith("collection_1", expect.objectContaining({
      title: "Document: study.docx",
      content: "Native doc text",
      sourceType: "upload",
      fileName: "study.docx",
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }));
  });

  it("persists url ingestion into the native notebook model", async () => {
    const result = await ingestUrlAction("collection_1", "https://example.com/article");

    expect(result.success).toBe(true);
    expect(createNativeNoteMock).toHaveBeenCalledWith("collection_1", expect.objectContaining({
      title: "Aggregated Resource: article",
      content: "Scraped web content",
      sourceType: "url",
      sourceLabel: "Aggregated Resource: article",
      sourceUrl: "https://example.com/article",
    }));
  });

  it("fails cleanly when no collection is selected", async () => {
    const fileResult = await ingestFileAction("", "study.docx", "ZmFrZQ==");
    const urlResult = await ingestUrlAction("", "https://example.com/article");

    expect(fileResult.success).toBe(false);
    expect(urlResult.success).toBe(false);
    expect(createNativeNoteMock).not.toHaveBeenCalled();
  });

  it("fails cleanly when file extraction returns empty content", async () => {
    extractRawTextMock.mockResolvedValue({
      value: "   ",
    });

    const result = await ingestFileAction("collection_1", "study.docx", "ZmFrZQ==");

    expect(result.success).toBe(false);
    expect(result.error).toContain("empty");
    expect(createNativeNoteMock).not.toHaveBeenCalled();
  });

  it("fails cleanly when url ingestion resolves to empty content", async () => {
    callNotebookToolMock.mockResolvedValue(JSON.stringify({ content: "   ", title: "Empty article" }));

    const result = await ingestUrlAction("collection_1", "https://example.com/article");

    expect(result.success).toBe(false);
    expect(result.error).toContain("empty");
    expect(createNativeNoteMock).not.toHaveBeenCalled();
  });
});
