"use client"

import { create } from "zustand"
import { ResearchCollection, FindingCard } from "@/types/research"
import { 
    listNativeCollections, 
    createNativeCollection, 
    addFindingToNativeCollection 
} from "@/lib/actions/research/native-notebook-actions"
import { toast } from "sonner"

interface NativeCollectionsState {
    collections: ResearchCollection[]
    activeCollectionId: string | null
    isLoading: boolean
    error: string | null
    
    // Actions
    fetchCollections: () => Promise<void>
    setActiveCollection: (id: string | null) => void
    createCollection: (name: string, description?: string) => Promise<string | null>
    addFinding: (collectionId: string, finding: FindingCard) => Promise<boolean>
    refreshActiveCollection: () => Promise<void>
}

export const useNativeCollections = create<NativeCollectionsState>((set, get) => ({
    collections: [],
    activeCollectionId: null,
    isLoading: false,
    error: null,

    fetchCollections: async () => {
        set({ isLoading: true, error: null })
        const res = await listNativeCollections()
        if (res.success && res.data) {
            set({ 
                collections: res.data as ResearchCollection[], 
                isLoading: false,
                activeCollectionId: get().activeCollectionId || (res.data[0]?.id || null)
            })
        } else {
            set({ isLoading: false, error: res.error || "Failed to fetch collections" })
        }
    },

    setActiveCollection: (id) => set({ activeCollectionId: id }),

    createCollection: async (name, description) => {
        set({ isLoading: true })
        const res = await createNativeCollection(name, description)
        if (res.success && res.data) {
            const newCol = res.data as ResearchCollection
            set((state) => ({
                collections: [newCol, ...state.collections],
                activeCollectionId: newCol.id,
                isLoading: false
            }))
            toast.success(`Created collection: ${name}`)
            return newCol.id
        } else {
            set({ isLoading: false, error: res.error || "Failed to create collection" })
            toast.error("Failed to create collection")
            return null
        }
    },

    addFinding: async (collectionId, finding) => {
        const res = await addFindingToNativeCollection(collectionId, finding)
        if (res.success) {
            set((state) => ({
                collections: state.collections.map(c => 
                    c.id === collectionId 
                        ? { ...c, findings: [res.data as FindingCard, ...(c.findings || [])] }
                        : c
                )
            }))
            toast.success("Added to collection")
            return true
        } else {
            toast.error("Failed to add finding")
            return false
        }
    },

    refreshActiveCollection: async () => {
        const { activeCollectionId } = get()
        if (!activeCollectionId) return
        
        const res = await listNativeCollections() // Simple refresh all for now
        if (res.success && res.data) {
            set({ collections: res.data as ResearchCollection[] })
        }
    }
}))
