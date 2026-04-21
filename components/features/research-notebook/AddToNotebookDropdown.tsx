"use client"

import React, { useState, useEffect } from "react"
import { ChevronDown } from "lucide-react"
import { toast } from "sonner"
import { listNativeNotebooks } from "@/lib/actions/research/native-notebook-actions"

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
          toast.error(result.error || "Failed to load notebooks")
        }
      } catch (error) {
        console.error("Error loading notebooks:", error)
        toast.error("Failed to load notebooks")
      } finally {
        setIsLoading(false)
      }
    }

    loadNotebooks()
  }, [isOpen])

  const handleSelectNotebook = (notebookId: string, notebookName: string) => {
    onAdd(notebookId)
    setIsOpen(false)
    toast.success(`Added to "${notebookName}"`)
  }

  const handleCreateNew = () => {
    // This could trigger a dialog to create a new notebook
    // For now, we'll just show a toast
    toast.error("Create new notebook not yet implemented")
    setIsOpen(false)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium transition-colors flex items-center gap-1"
      >
        <span>Add to Notebook</span>
        <ChevronDown className="w-4 h-4" />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
          {isLoading ? (
            <div className="px-3 py-2 text-sm text-gray-600">Loading notebooks...</div>
          ) : notebooks.length === 0 ? (
            <div className="px-3 py-2 text-sm text-gray-600">No notebooks yet</div>
          ) : (
            <>
              {notebooks.map((notebook) => (
                <button
                  key={notebook.id}
                  onClick={() => handleSelectNotebook(notebook.id, notebook.name)}
                  className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                >
                  {notebook.name}
                </button>
              ))}
            </>
          )}

          <button
            onClick={handleCreateNew}
            className="w-full text-left px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 font-medium"
          >
            + Create new notebook
          </button>
        </div>
      )}
    </div>
  )
}
