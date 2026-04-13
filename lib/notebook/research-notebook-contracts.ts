import type { GraphNode } from "@/types/research"

type RemoveHandlers = {
  activeNotebookId: string | null | undefined
  sourceId: string
  sourceType: "finding" | "note"
  removeFinding: (notebookId: string, findingId: string) => Promise<boolean>
  removeNote: (notebookId: string, noteId: string) => Promise<boolean>
}

export async function assertNotebookMutationSucceeded(result: boolean, message: string) {
  if (!result) {
    throw new Error(message)
  }
}

export async function removeNotebookSource({
  activeNotebookId,
  sourceId,
  sourceType,
  removeFinding,
  removeNote,
}: RemoveHandlers) {
  if (!activeNotebookId) {
    throw new Error("Select a notebook before editing sources")
  }

  if (sourceType === "note") {
    return removeNote(activeNotebookId, sourceId)
  }

  return removeFinding(activeNotebookId, sourceId)
}

type GraphSelectionArgs = {
  nodeId: string
  nodeType: GraphNode["type"]
  scrollToSection: (id: string) => void
  openFinding: (id: string) => void
}

export function handleNotebookGraphSelection({
  nodeId,
  nodeType,
  scrollToSection,
  openFinding,
}: GraphSelectionArgs) {
  if (nodeType === "SECTION") {
    scrollToSection(nodeId)
    return
  }

  openFinding(nodeId)
}
