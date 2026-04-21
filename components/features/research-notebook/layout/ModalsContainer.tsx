"use client"

import { NewNotebookDialog } from "../NewNotebookDialog"
import { FindingDetailDialog } from "../FindingDetailDialog"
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
        <FindingDetailDialog 
          finding={selectedFinding}
          isOpen={!!selectedFinding}
          onClose={() => setSelectedFinding(null)}
          onCollect={async (f) => {
            if (activeNotebookId) {
              await addFinding(activeNotebookId, f)
            }
          }}
          isFetchingDetails={false}
          fullContent={null}
        />
      )}
    </>
  )
}
