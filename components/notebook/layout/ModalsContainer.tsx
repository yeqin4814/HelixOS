"use client"

import { NewNotebookDialog } from "../NewNotebookDialog"
import { FindingReviewModal } from "../FindingReviewModal"
import { FindingCard } from "@/types/research"

interface ModalsContainerProps {
  isNewNotebookDialogOpen: boolean
  setIsNewNotebookDialogOpen: (open: boolean) => void
  handleCreateNotebook: (name: string, desc: string) => Promise<void>
  selectedFinding: FindingCard | null
  setSelectedFinding: (f: FindingCard | null) => void
  activeNotebookId: string | null
  addFinding: (cid: string, f: FindingCard) => Promise<boolean>
}

export function ModalsContainer({
  isNewNotebookDialogOpen,
  setIsNewNotebookDialogOpen,
  handleCreateNotebook,
  selectedFinding,
  setSelectedFinding,
  activeNotebookId,
  addFinding
}: ModalsContainerProps) {
  return (
    <>
      <NewNotebookDialog 
        open={isNewNotebookDialogOpen}
        onOpenChange={setIsNewNotebookDialogOpen}
        onCreate={handleCreateNotebook}
      />

      {selectedFinding && (
        <FindingReviewModal
          finding={selectedFinding}
          isOpen={!!selectedFinding}
          onClose={() => setSelectedFinding(null)}
          onImport={async (f) => {
            if (activeNotebookId) {
              await addFinding(activeNotebookId, f)
            }
          }}
        />
      )}
    </>
  )
}
