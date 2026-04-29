import React from "react"
import { describe, it, expect, vi, beforeEach } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"

import { SourceTray } from "@/components/features/research-notebook/SourceTray"
import { FindingCard as DiscoveryFindingCard } from "@/components/features/research-notebook/discovery/FindingCard"
import { ResearchScouter } from "@/components/features/research-notebook/ResearchScouter"
import {
  assertNotebookMutationSucceeded,
  handleNotebookGraphSelection,
  removeNotebookSource,
} from "@/lib/notebook/research-notebook-contracts"
import type { FindingCard, ResearchNotebook } from "@/types/research"

vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, layout, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}))

const finding: FindingCard = {
  id: "finding-1",
  title: "FGF21 response improves fibrosis markers",
  type: "publication",
  source: "PubMed",
  year: 2025,
  relevance: 0.96,
  findings: "Short finding summary",
  entities: ["FGF21", "MASH", "Fibrosis"],
}

const notebook: ResearchNotebook = {
  id: "nb-1",
  name: "Metabolic Notebook",
  description: "Research notebook",
  findings: [finding],
  nativeNotes: [
    {
      id: "note-1",
      notebookId: "nb-1",
      title: "Protocol note",
      content: "content",
      sourceType: "manual",
      createdAt: new Date("2026-04-10T00:00:00Z"),
      updatedAt: new Date("2026-04-10T00:00:00Z"),
    },
  ],
  wikiSections: [],
  createdAt: new Date("2026-04-10T00:00:00Z"),
}

describe("research notebook contracts", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("routes finding and note removals to the correct persistence handlers", async () => {
    const removeFinding = vi.fn().mockResolvedValue(true)
    const removeNote = vi.fn().mockResolvedValue(true)

    await removeNotebookSource({
      activeNotebookId: "nb-1",
      sourceId: "finding-1",
      sourceType: "finding",
      removeFinding,
      removeNote,
    })

    await removeNotebookSource({
      activeNotebookId: "nb-1",
      sourceId: "note-1",
      sourceType: "note",
      removeFinding,
      removeNote,
    })

    expect(removeFinding).toHaveBeenCalledWith("nb-1", "finding-1")
    expect(removeNote).toHaveBeenCalledWith("nb-1", "note-1")
  })

  it("throws when notebook mutations report failure without throwing", async () => {
    await expect(assertNotebookMutationSucceeded(false, "Integration failed")).rejects.toThrow("Integration failed")
    await expect(assertNotebookMutationSucceeded(true, "Integration failed")).resolves.toBeUndefined()
  })

  it("separates graph navigation for sections and findings", () => {
    const scrollToSection = vi.fn()
    const openFinding = vi.fn()

    handleNotebookGraphSelection({
      nodeId: "wiki-1",
      nodeType: "SECTION",
      scrollToSection,
      openFinding,
    })

    handleNotebookGraphSelection({
      nodeId: "finding-1",
      nodeType: "FINDING",
      scrollToSection,
      openFinding,
    })

    expect(scrollToSection).toHaveBeenCalledWith("wiki-1")
    expect(openFinding).toHaveBeenCalledWith("finding-1")
  })
})

describe("research notebook accessibility", () => {
  it("adds accessible names to source tray icon controls", () => {
    render(
      <SourceTray
        activeNotebook={notebook}
        onRemoveSource={vi.fn()}
        onAddSource={vi.fn()}
        onSwitchNotebook={vi.fn()}
        onRefresh={vi.fn()}
        onToggleSourceVisibility={vi.fn()}
      />,
    )

    expect(screen.getByRole("button", { name: /collapse knowledge shelf/i })).toBeTruthy()
    expect(screen.getByRole("button", { name: /switch notebook/i })).toBeTruthy()
    expect(screen.getByRole("button", { name: /refresh notebook sources/i })).toBeTruthy()
    expect(screen.getByRole("button", { name: /remove protocol note/i })).toBeTruthy()
  })

  it("exposes filter state on the research scouter", () => {
    render(<ResearchScouter onSearch={vi.fn()} isSearching={false} />)

    const filterButton = screen.getByRole("button", { name: /toggle filters/i })
    expect(filterButton.getAttribute("aria-expanded")).toBe("false")

    fireEvent.click(filterButton)

    expect(filterButton.getAttribute("aria-expanded")).toBe("true")
  })

  it("allows keyboard activation for discovery findings", () => {
    const onFindingSelect = vi.fn()

    render(
      <DiscoveryFindingCard
        finding={finding}
        idx={0}
        selectedIds={[]}
        onToggleSelection={vi.fn()}
        onCollect={vi.fn()}
        notebooks={[notebook]}
        onNewNotebook={vi.fn()}
        onFindingSelect={onFindingSelect}
      />,
    )

    const openButton = screen.getByRole("button", { name: /open finding details for fgf21 response improves fibrosis markers/i })
    fireEvent.keyDown(openButton, { key: "Enter" })

    expect(onFindingSelect).toHaveBeenCalledWith(finding)
  })

  it("removes misleading hard-coded notebook trust copy", () => {
    const { container } = render(
      <SourceTray
        activeNotebook={notebook}
        onRemoveSource={vi.fn()}
        onAddSource={vi.fn()}
        onSwitchNotebook={vi.fn()}
        onRefresh={vi.fn()}
        onToggleSourceVisibility={vi.fn()}
      />,
    )

    expect(screen.queryByText(/all sources are grounded in easl/i)).toBeNull()
    expect(container.textContent).not.toContain("98%")
  })
})
