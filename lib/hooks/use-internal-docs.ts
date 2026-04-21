// lib/hooks/use-internal-docs.ts

"use client"

import { useState } from "react"
import { InternalDoc, DocumentCategory } from "@/lib/services/internal-docs/types"
import { useFeedback } from "@/lib/hooks/use-feedback"
import {
  searchInternalDocuments,
  listInternalDocuments,
  createInternalDocument,
  updateInternalDocument,
  deleteInternalDocument,
  getInternalDocumentStats
} from "@/lib/actions/research/internal-docs-actions"

/**
 * Hook for managing internal documentation in UI.
 * Handles searching, CRUD operations, and state management.
 */
export function useInternalDocs() {
  const [documents, setDocuments] = useState<InternalDoc[]>([])
  const [selectedDocument, setSelectedDocument] = useState<InternalDoc | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [stats, setStats] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<DocumentCategory[]>([])
  const [tagFilter, setTagFilter] = useState<string[]>([])
  const feedback = useFeedback()
  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setDocuments([])
      return
    }

    try {
      setIsLoading(true)
      setSearchQuery(query)

      const result = await searchInternalDocuments(query, {
        categories: categoryFilter.length > 0 ? categoryFilter : undefined,
        tags: tagFilter.length > 0 ? tagFilter : undefined
      })

      if (result.success) {
        setDocuments(result.documents)
        feedback.setSuccess(`Found ${result.count} documents`)
      } else {
        feedback.setError("Search failed: " + result.error)
      }
    } catch (error) {
      feedback.setError("Search error: " + String(error))
    } finally {
      setIsLoading(false)
    }
  }

  const handleLoadAll = async () => {
    try {
      setIsLoading(true)

      const result = await listInternalDocuments()

      if (result.success) {
        setDocuments(result.documents)
        feedback.setSuccess(`Loaded ${result.count} documents`)
      } else {
        feedback.setError("Load failed: " + result.error)
      }
    } catch (error) {
      feedback.setError("Load error: " + String(error))
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = async (
    userId: string,
    data: {
      title: string
      content: string
      category: DocumentCategory
      tags?: string[]
      excerpt?: string
      url?: string
      isPublished?: boolean
    }
  ) => {
    try {
      setIsLoading(true)

      const result = await createInternalDocument(userId, data)

      if (result.success && result.document) {
        setDocuments([result.document, ...documents])
        feedback.setSuccess("Document created")
        return result.document
      } else {
        feedback.setError("Create failed: " + result.error)
        return null
      }
    } catch (error) {
      feedback.setError("Create error: " + String(error))
      return null
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdate = async (
    userId: string,
    documentId: string,
    updates: Partial<InternalDoc>
  ) => {
    try {
      setIsLoading(true)

      const result = await updateInternalDocument(userId, documentId, updates)

      if (result.success && result.document) {
        setDocuments(
          documents.map(d => (d.id === documentId ? result.document : d))
        )
        setSelectedDocument(result.document)
        feedback.setSuccess("Document updated")
        return result.document
      } else {
        feedback.setError("Update failed: " + result.error)
        return null
      }
    } catch (error) {
      feedback.setError("Update error: " + String(error))
      return null
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (documentId: string) => {
    try {
      setIsLoading(true)

      const result = await deleteInternalDocument(documentId)

      if (result.success) {
        setDocuments(documents.filter(d => d.id !== documentId))
        if (selectedDocument?.id === documentId) {
          setSelectedDocument(null)
        }
        feedback.setSuccess("Document deleted")
      } else {
        feedback.setError("Delete failed: " + result.error)
      }
    } catch (error) {
      feedback.setError("Delete error: " + String(error))
    } finally {
      setIsLoading(false)
    }
  }

  const handleLoadStats = async () => {
    try {
      const result = await getInternalDocumentStats()

      if (result.success) {
        setStats(result.stats)
      }
    } catch (error) {
      console.error("Stats error: " + String(error))
    }
  }

  return {
    // State
    documents,
    selectedDocument,
    isLoading,
    stats,
    searchQuery,
    categoryFilter,
    tagFilter,

    // Setters
    setSelectedDocument,
    setCategoryFilter,
    setTagFilter,

    // Actions
    handleSearch,
    handleLoadAll,
    handleCreate,
    handleUpdate,
    handleDelete,
    handleLoadStats
  }
}
