"use client"

import React, { useState, useEffect } from "react"
import { ChevronDown } from "lucide-react"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"
import { listNativeNotebooks } from "@/lib/actions/research/native-notebook-actions"
import { cn } from "@/lib/utils"

interface AddToNotebookDropdownProps {
  documentId: string
  source: "pubmed" | "clinical-trials" | "cochrane"
  onAdd: (notebookId: string) => void
}

interface NotebookOption {
  id: string
  name: string
}

export function AddToNotebookDropdown({
  documentId,
  source,
  onAdd,
}: AddToNotebookDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [notebooks, setNotebooks] = useState<NotebookOption[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const feedback = useFeedback()

  useEffect(() => {
    const loadNotebooks = async () => {
      if (!isOpen) return

      setIsLoading(true)
      try {
        // Fetch notebooks using server action
        const result = await listNativeNotebooks()
        if (result.success && result.data) {
          const notebookOptions = result.data.map((nb) => ({
            id: nb.id,
            name: nb.name
          }))
          setNotebooks(notebookOptions)
        } else {
          feedback.setError(result.error || "Failed to load notebooks")
        }
      } catch (error) {
        console.error("Error loading notebooks:", error)
        feedback.setError("Failed to load notebooks")
      } finally {
        setIsLoading(false)
      }
    }

    loadNotebooks()
  }, [isOpen])

  const handleSelectNotebook = (notebookId: string, notebookName: string) => {
    onAdd(notebookId)
    setIsOpen(false)
    feedback.setSuccess(`Added to "${notebookName}"`)
  }

  const handleCreateNew = () => {
    // This could trigger a dialog to create a new notebook
    // For now, we'll just show a toast
    feedback.setError("Create new notebook not yet implemented")
    setIsOpen(false)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full py-2.5 bg-primary text-white rounded-xl hover:bg-primary/90 text-[11px] font-black uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-[0.98] transition-all font-fira flex items-center justify-center gap-2"
      >
        <span>Add to Notebook</span>
        <ChevronDown className={cn("size-3.5 transition-transform", isOpen && "rotate-180")} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-full min-w-[200px] bg-card border border-border/60 rounded-xl shadow-premium z-50 overflow-hidden backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="p-1.5 space-y-1">
            {isLoading ? (
              <div className="px-3 py-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 text-center font-fira">
                Syncing Notebooks...
              </div>
            ) : notebooks.length === 0 ? (
              <div className="px-3 py-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 text-center font-fira">
                No active repositories
              </div>
            ) : (
              <div className="max-h-[200px] overflow-y-auto">
                {notebooks.map((notebook) => (
                  <button
                    key={notebook.id}
                    onClick={() => handleSelectNotebook(notebook.id, notebook.name)}
                    className="w-full text-left px-3 py-2.5 text-[11px] font-bold text-foreground hover:bg-primary/10 hover:text-primary rounded-lg transition-colors flex items-center justify-between group"
                  >
                    <span>{notebook.name}</span>
                    <div className="size-1.5 rounded-full bg-primary/20 group-hover:bg-primary transition-colors" />
                  </button>
                ))}
              </div>
            )}

            <div className="pt-1 mt-1 border-t border-border/30">
              <button
                onClick={handleCreateNew}
                className="w-full text-left px-3 py-2.5 text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/10 rounded-lg transition-colors font-fira"
              >
                + Initialize New Repo
              </button>
            </div>
          </div>
        </div>
      )}
      <InlineStatus feedback={feedback.feedback} />
    </div>
  )
}
