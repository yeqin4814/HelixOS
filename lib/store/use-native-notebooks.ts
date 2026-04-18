"use client"

import { create } from "zustand"
import { ResearchNotebook, FindingCard } from "@/types/research"
import { 
    listNativeNotebooks, 
    createNativeNotebook, 
    addFindingToNotebook 
} from "@/lib/actions/research/native-notebook-actions"
import { useFeedback } from "@/lib/hooks/use-feedback"

interface NativeNotebooksState {
    notebooks: ResearchNotebook[]
    activeNotebookId: string | null
    isLoading: boolean
    error: string | null
    
    // Actions
    fetchNotebooks: () => Promise<void>
    setActiveNotebook: (id: string | null) => void
    createNotebook: (name: string, description?: string) => Promise<string | null>
    addFinding: (notebookId: string, finding: FindingCard) => Promise<boolean>
    refreshActiveNotebook: () => Promise<void>
}

export const useNativeNotebooks = create<NativeNotebooksState>((set, get) => ({
    notebooks: [],
    activeNotebookId: null,
    isLoading: false,
    error: null,

    fetchNotebooks: async () => {
        set({ isLoading: true, error: null })
        const res = await listNativeNotebooks()
        if (res.success && res.data) {
            set({ 
                notebooks: res.data as ResearchNotebook[], 
                isLoading: false,
                activeNotebookId: get().activeNotebookId || (res.data[0]?.id || null)
            })
        } else {
            set({ isLoading: false, error: res.error || "Failed to fetch notebooks" })
        }
    },

    setActiveNotebook: (id) => set({ activeNotebookId: id }),

    createNotebook: async (name, description) => {
        set({ isLoading: true })
        const res = await createNativeNotebook(name, description)
        if (res.success && res.data) {
            const newNb = res.data as ResearchNotebook
            set((state) => ({
                notebooks: [newNb, ...state.notebooks],
                activeNotebookId: newNb.id,
                isLoading: false
            }))
            // feedback handled by consuming component
            return newNb.id
        } else {
            set({ isLoading: false, error: res.error || "Failed to create notebook" })
            // feedback handled by consuming component
            return null
        }
    },

    addFinding: async (notebookId, finding) => {
        const res = await addFindingToNotebook(notebookId, finding)
        if (res.success) {
            set((state) => ({
                notebooks: state.notebooks.map(nb => 
                    nb.id === notebookId 
                        ? { ...nb, findings: [res.data as FindingCard, ...(nb.findings || [])] }
                        : nb
                )
            }))
            // feedback handled by consuming component
            return true
        } else {
            // feedback handled by consuming component
            return false
        }
    },

    refreshActiveNotebook: async () => {
        const { activeNotebookId } = get()
        if (!activeNotebookId) return
        
        const res = await listNativeNotebooks() // Simple refresh all for now
        if (res.success && res.data) {
            set({ notebooks: res.data as ResearchNotebook[] })
        }
    }
}))
