"use client"

import { useState, useEffect, useCallback } from "react"
import { FindingCard, ResearchNotebook } from "@/types/research"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { 
  listNativeNotebooks, 
  createNativeNotebook, 
  addFindingToNotebook as addNativeFindingToNotebook,
  createNativeNote,
  removeFindingFromNotebook,
  removeNativeNote,
  updateNotebookWikiSection,
  deleteWikiSection as deleteWikiSectionAction
} from "@/lib/actions/research/native-notebook-actions"

/**
 * SOLID Hook: Handles the durable persistence state.
 * Responsible for "S"aved evidence and notebook management (Persistence domain).
 */
export function useNotebookPersistence() {
  const [notebooks, setNotebooks] = useState<ResearchNotebook[]>([])
  const [activeNotebookId, setActiveNotebookId] = useState<string | null>(null)
  const [isSyncing, setIsSyncing] = useState(false)
  const feedback = useFeedback()

  const loadNotebooks = useCallback(async () => {
    try {
      setIsSyncing(true)
      const result = await listNativeNotebooks()
      
      if (result.success) {
        const mapped = (result.data || []).map((item: ResearchNotebook) => ({
          ...item,
          title: item.name || "Untitled Notebook",
          name: (item.name || "Collection").replace(/Collection/g, 'Notebook'),
          findings: item.findings || [],
          wikiSections: item.wikiSections || []
        }))
        setNotebooks(mapped)
        
        setActiveNotebookId(prev => {
          if (!prev && mapped.length > 0) return mapped[0].id
          return prev
        })
      } else {
        throw new Error(result.error)
      }
    } catch (err: any) {
      console.error("[DEPOSITORY] Load notebooks failed:", err)
      feedback.setError("Failed to load notebooks")
    } finally {
      setIsSyncing(false)
    }
  }, [])

  useEffect(() => {
    loadNotebooks()
  }, [loadNotebooks])

  const activeNotebook = notebooks.find(nb => nb.id === activeNotebookId)

  const addFinding = async (notebookId: string, f: FindingCard) => {
    console.log(`[SECOND-BRAIN] Persistence: Starting integration of finding: "${f.title}" (ID: ${f.id})`);
    try {
      const result = await addNativeFindingToNotebook(notebookId, f)
      console.log("[SECOND-BRAIN] Persistence: Server Result:", result);
      
      if (result.success) {
        feedback.setSuccess(`Integrated into Second Brain`)
        console.log("[SECOND-BRAIN] Persistence: Refreshing list...");
        await loadNotebooks()
        return true
      }
      console.error("[SECOND-BRAIN] Persistence: Failure in Server Action:", result.error);
      feedback.setError(result.error || "Integration failed")
      return false
    } catch (err: any) {
      console.error("[SECOND-BRAIN] Persistence: Critical error:", err)
      feedback.setError("Second Brain integration failed")
      return false
    }
  }

  const createNotebook = async (name: string, description: string) => {
    try {
      setIsSyncing(true)
      const result = await createNativeNotebook(name, description)
      
      if (result.success) {
        await loadNotebooks()
        const newId = result.data?.id
        if (newId) {
          setActiveNotebookId(newId)
          feedback.setSuccess(`Notebook initialized: ${name}`)
        }
      } else {
        throw new Error(result.error)
      }
    } catch (err: any) {
      console.error("[DEPOSITORY] Initialization failed:", err)
      feedback.setError("Initialization failed")
    } finally {
      setIsSyncing(false)
    }
  }

  const removeFinding = async (findingId: string) => {
    if (!activeNotebookId) return false
    try {
      const result = await removeFindingFromNotebook(activeNotebookId, findingId)
      if (result.success) {
        await loadNotebooks()
        return true
      }
      return false
    } catch (err) {
      console.error("[DEPOSITORY] Removal failed:", err)
      return false
    }
  }

  const removeNote = async (noteId: string) => {
    if (!activeNotebookId) return false
    try {
      const result = await removeNativeNote(activeNotebookId, noteId)
      if (result.success) {
        await loadNotebooks()
        return true
      }
      return false
    } catch (err) {
      console.error("[DEPOSITORY] Note removal failed:", err)
      return false
    }
  }

  const updateWikiSection = async (section: any) => {
    if (!activeNotebookId) return null
    try {
      const result = await updateNotebookWikiSection(activeNotebookId, section)
      if (result.success) {
        await loadNotebooks()
        return result.data
      }
      return null
    } catch (err) {
      console.error("[DEPOSITORY] Wiki update failed:", err)
      return null
    }
  }

  const deleteWikiSection = async (sectionId: string) => {
    if (!activeNotebookId) return false
    try {
      const result = await deleteWikiSectionAction(activeNotebookId, sectionId)
      if (result.success) {
        await loadNotebooks()
        return true
      }
      return false
    } catch (err) {
      console.error("[DEPOSITORY] Wiki deletion failed:", err)
      return false
    }
  }

  const addNote = async (notebookId: string, content: any) => {
    try {
      const result = await createNativeNote(notebookId, content)
      if (result.success) {
        feedback.setSuccess(`Note integrated into notebook`)
        await loadNotebooks()
        return true
      }
      feedback.setError(result.error || "Note integration failed")
      return false
    } catch (err: any) {
      console.error("[DEPOSITORY] Note integration failed:", err)
      feedback.setError("Note integration failed")
      return false
    }
  }

  return {
    notebooks,
    activeNotebookId,
    setActiveNotebookId,
    activeNotebook,
    isSyncing,
    loadNotebooks,
    addFinding,
    addNote,
    createNotebook,
    removeFinding,
    removeNote,
    updateWikiSection,
    deleteWikiSection
  }
}
