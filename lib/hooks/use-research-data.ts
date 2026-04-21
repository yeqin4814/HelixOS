"use client"

import { useState, useEffect, useCallback } from "react"
import { FindingCard, ResearchNotebook, Message } from "@/types/research"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { 
  listNativeNotebooks, 
  createNativeNotebook, 
  addFindingToNotebook as addNativeFindingToNotebook
} from "@/lib/actions/research/native-notebook-actions"
import { oracleSearch } from "@/lib/actions/research/discovery-actions"

export function useResearchData() {
  const [notebooks, setNotebooks] = useState<ResearchNotebook[]>([])
  const [activeNotebookId, setActiveNotebookId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [results, setResults] = useState<FindingCard[]>([])
  const feedback = useFeedback()
  const loadNotebooks = useCallback(async () => {
    try {
      setIsLoading(true)
      const result = await listNativeNotebooks()
      if (result.success) {
        // Map native data to the ResearchNotebook type, normalizing legacy terminology
        const mapped = (result.data || []).map((item: ResearchNotebook) => ({
          ...item,
          name: item.name.replace(/Collection/g, 'Notebook'),
          findings: item.findings || []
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
      console.error("[RESEARCH] Load notebooks failed:", err)
      feedback.setError("Failed to load notebooks")
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadNotebooks()
  }, [loadNotebooks])

  const activeNotebook = notebooks.find(nb => nb.id === activeNotebookId)

  const handleSearch = async (query: string, setIsSearching: (b: boolean) => void, mission?: string, filters?: Record<string, unknown>) => {
    try {
      setIsSearching(true)
      const result = await oracleSearch({ 
        query,
        mission_id: mission,
        metadata: filters 
      })
      
      if (result.success) {
        setResults(result.findings || [])
      } else {
        throw new Error(result.error)
      }
    } catch (err: any) {
      console.error("[RESEARCH] Scout mission failed:", err)
      feedback.setError("Discovery scout mission failed")
    } finally {
      setIsSearching(false)
    }
  }

  const addFindingToNotebook = async (notebookId: string, f: FindingCard) => {
     try {
        const result = await addNativeFindingToNotebook(notebookId, f)
        
        if (result.success) {
          feedback.setSuccess(`Evidence integrated into notebook`)
          await loadNotebooks()
          return true
        }
        return false
     } catch (err: any) {
        console.error("[RESEARCH] Integration failed:", err)
        feedback.setError("Integration failed")
        return false
     }
  }

  const createNotebook = async (name: string, description: string) => {
     try {
       const result = await createNativeNotebook(name, description)
       
       if (result.success) {
         await loadNotebooks()
         // @ts-ignore
         const newId = result.data?.id
         if (newId) setActiveNotebookId(newId)
         feedback.setSuccess(`New notebook initialized: ${name}`)
       } else {
         throw new Error(result.error)
       }
     } catch (err: unknown) {
       const error = err instanceof Error ? err : new Error(String(err));
       console.error("[RESEARCH] Initialization failed:", error)
       feedback.setError("Initialization failed")
     }
  }

  const removeFinding = async (notebookId: string, findingId: string) => {
    const { removeFindingFromNotebook } = await import("@/lib/actions/research/native-notebook-actions")
    try {
      const result = await removeFindingFromNotebook(notebookId, findingId)
      if (result.success) {
        await loadNotebooks()
        return true
      }
      return false
    } catch (err) {
      console.error("[RESEARCH] Removal failed:", err)
      return false
    }
  }

  const removeNote = async (notebookId: string, noteId: string) => {
    const { removeNativeNote } = await import("@/lib/actions/research/native-notebook-actions")
    try {
      const result = await removeNativeNote(notebookId, noteId)
      if (result.success) {
        await loadNotebooks()
        return true
      }
      return false
    } catch (err) {
       console.error("[RESEARCH] Note removal failed:", err)
       return false
    }
  }

  const updateWikiSection = async (notebookId: string, section: any) => {
    const { updateNotebookWikiSection } = await import("@/lib/actions/research/native-notebook-actions")
    try {
      const result = await updateNotebookWikiSection(notebookId, section)
      if (result.success) {
        await loadNotebooks()
        return result.data
      }
      return null
    } catch (err) {
      console.error("[RESEARCH] Wiki update failed:", err)
      return null
    }
  }

  const deleteWikiSectionAction = async (notebookId: string, sectionId: string) => {
    const { deleteWikiSection } = await import("@/lib/actions/research/native-notebook-actions")
    try {
      const result = await deleteWikiSection(notebookId, sectionId)
      if (result.success) {
        await loadNotebooks()
        return true
      }
      return false
    } catch (err) {
      console.error("[RESEARCH] Wiki deletion failed:", err)
      return false
    }
  }

  return {
    notebooks,
    activeNotebookId,
    setActiveNotebookId,
    activeNotebook,
    isLoading,
    results,
    setResults,
    loadNotebooks,
    handleSearch,
    addFindingToNotebook,
    createNotebook,
    removeFinding,
    removeNote,
    updateWikiSection,
    deleteWikiSection: deleteWikiSectionAction
  }
}
