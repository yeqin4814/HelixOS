import { useState, useEffect, useMemo } from "react"
import { Note, NoteMetadata, NotebookTab } from "../types"
import { 
    listNotesAction, 
    addNoteAction, 
    verifyNoteAction, 
    rejectNoteAction, 
    flagConflictAction,
    searchNotebookAction,
    exportNoteToCohortAction,
    persistCohortAction
} from "@/lib/actions/notebook-actions"
import { 
    proposeScoutMissionAction, 
    executeScoutMissionAction, 
    brainstormHypothesisAction,
    refineInsightAction
} from "@/lib/actions/research-agent-actions"

// Mock for demo if needed
const MOCK_NOTES: Note[] = [
    {
        id: "scout-01",
        title: "Endpoint Divergence: Phase III vs REAL-WORLD",
        content: "Draft analysis of patient subgroup B showing early signal for increased progression risk when excluding prior biologics.",
        createdAt: new Date().toISOString(),
        source: "agent",
        metadata: {
            pillar: "Endpoints",
            confidence: 94,
            status: "pending",
            pico_mapping: {
                population: "Subgroup B",
                outcome: "Progression risk"
            }
        }
    }
]

export function useNotebook(notebookId: string) {
    const [notes, setNotes] = useState<Note[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState("")
    const [activeTab, setActiveTab] = useState<NotebookTab>("library")
    const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null)
    const [selectedPillar, setSelectedPillar] = useState<string | "All">("All")
    const [discoveryMode, setDiscoveryMode] = useState(false)
    const [discoveryResults, setDiscoveryResults] = useState<{ notes: Note[], external: any[] }>({ notes: [], external: [] })
    const [isSearching, setIsSearching] = useState(false)
    
    const [isScoutMode, setIsScoutMode] = useState(true)
    const [isScouting, setIsScouting] = useState(false)
    const [showScoutMission, setShowScoutMission] = useState(false)
    const [proposedPlan, setProposedPlan] = useState<any>(null)
    const [isProposing, setIsProposing] = useState(false)
    const [scoutGoal, setScoutGoal] = useState("")
    const [scoutPillar, setScoutPillar] = useState<string>("Baseline")

    const [isCreating, setIsCreating] = useState(false)
    const [showCreateDialog, setShowCreateDialog] = useState(false)
    const [newNoteTitle, setNewNoteTitle] = useState("")
    const [newNoteContent, setNewNoteContent] = useState("")

    useEffect(() => {
        if (notebookId) refresh()
    }, [notebookId])

    async function refresh() {
        if (!notebookId) return
        setIsLoading(true)
        try {
            const result = await listNotesAction(notebookId)
            if (Array.isArray(result)) setNotes(result as Note[])
            else if (result?.notes) setNotes(result.notes as Note[])
            else setNotes(MOCK_NOTES)
        } catch (e) {
            setNotes(MOCK_NOTES)
        } finally {
            setIsLoading(false)
        }
    }

    // Debounced Search with Concurrent Protection
    useEffect(() => {
        let ignore = false
        const timer = setTimeout(async () => {
            if (searchQuery.length > 2) {
                setIsSearching(true)
                try {
                    const results = await searchNotebookAction(notebookId, searchQuery, discoveryMode)
                    if (!ignore) {
                        setDiscoveryResults(results)
                    }
                } finally {
                    if (!ignore) {
                        setIsSearching(false)
                    }
                }
            } else {
                setDiscoveryResults({ notes: [], external: [] })
            }
        }, 650) // Increased debounce for deep discovery synthesis
        return () => {
            ignore = true
            clearTimeout(timer)
        }
    }, [searchQuery, discoveryMode, notebookId])

    const handleProposeMission = async () => {
        if (!scoutGoal) return
        setIsProposing(true)
        try {
            const plan = await proposeScoutMissionAction(scoutGoal, scoutPillar)
            setProposedPlan(plan)
        } catch (e) {
            console.error(e)
        } finally {
            setIsProposing(false)
        }
    }

    const handleLaunchScout = async () => {
        if (!proposedPlan) return
        setIsScouting(true)
        try {
            await executeScoutMissionAction(notebookId, proposedPlan)
            setShowScoutMission(false)
            setProposedPlan(null)
            setScoutGoal("")
            await refresh()
        } catch (e) {
            console.error(e)
        } finally {
            setIsScouting(false)
        }
    }

    const handleVerify = async (noteId: string) => {
        await verifyNoteAction(notebookId, noteId)
        await refresh()
    }

    const handleReject = async (noteId: string) => {
        await rejectNoteAction(notebookId, noteId)
        if (selectedNoteId === noteId) setSelectedNoteId(null)
        await refresh()
    }

    const handleRefine = async (noteId: string, title: string) => {
        setIsScouting(true)
        try {
            await refineInsightAction(notebookId, noteId, title)
            await refresh()
        } catch (e) {
            console.error(e)
        } finally {
            setIsScouting(false)
        }
    }

    const handleFlagConflict = async (noteId: string) => {
        await flagConflictAction(notebookId, noteId, "Automated cross-check detected potential divergence.")
        await refresh()
    }

    const handleAddNote = async (title: string, content: string) => {
        if (!title || !content) return
        setIsCreating(true)
        try {
            await addNoteAction(notebookId, title, content)
            setShowCreateDialog(false)
            await refresh()
        } finally {
            setIsCreating(false)
        }
    }

    const handleBrainstorm = async (topic: string) => {
        setIsScouting(true)
        try {
            const result = await brainstormHypothesisAction(notebookId, topic)
            await refresh()
            return result.success
        } catch (e) {
            console.error(e)
            return false
        } finally {
            setIsScouting(false)
        }
    }

    const handleExportToCohort = async (noteId: string) => {
        setIsScouting(true) // Reuse scouting state for loading
        try {
            // 1. Generate the SQL from PICO
            const result = await exportNoteToCohortAction(notebookId, noteId)
            if (result.success && result.sql) {
                // 2. Persist to OMOP Registry
                const note = notes.find(n => n.id === noteId)
                await persistCohortAction(
                    `COHORT: ${note?.title || noteId}`, 
                    result.sql, 
                    result.conceptIds || []
                )
                // 3. Mark note as verified upon export
                await verifyNoteAction(notebookId, noteId)
                await refresh()
            }
        } finally {
            setIsScouting(false)
        }
    }

    const filteredNotes = useMemo(() => {
        const query = searchQuery.toLowerCase().trim()
        
        // 1. If we have remote discovery results (Semantic Search), give them priority if we are in discovery mode
        if (discoveryMode && query.length > 2 && discoveryResults.notes.length > 0) {
            return discoveryResults.notes.filter(n => {
                const matchesPillar = selectedPillar === "All" || n.metadata?.pillar === selectedPillar
                return matchesPillar
            })
        }

        // 2. Default high-fidelity local fuzzy search
        return notes.filter(n => {
            const title = n.title?.toLowerCase() || ""
            const content = n.content?.toLowerCase() || ""
            const matchesSearch = query === "" || title.includes(query) || content.includes(query)
            const matchesPillar = selectedPillar === "All" || n.metadata?.pillar === selectedPillar
            return matchesSearch && matchesPillar
        })
    }, [notes, searchQuery, selectedPillar, discoveryResults.notes, discoveryMode])

    const selectedNote = notes.find(n => n.id === selectedNoteId)

    const handleLinkToCanvas = async (finding: any) => {
        setIsCreating(true)
        try {
            await addNoteAction(notebookId, finding.title, finding.description)
            await refresh()
            // Toasts are handled at the UI layer or via return
            return true
        } catch (e) {
            return false
        } finally {
            setIsCreating(false)
        }
    }

    return {
        notes,
        filteredNotes,
        selectedNote,
        isLoading,
        searchQuery,
        setSearchQuery,
        activeTab,
        setActiveTab,
        selectedNoteId,
        setSelectedNoteId,
        selectedPillar,
        setSelectedPillar,
        discoveryMode,
        setDiscoveryMode,
        discoveryResults,
        isSearching,
        isScoutMode,
        setIsScoutMode,
        isScouting,
        showScoutMission,
        setShowScoutMission,
        proposedPlan,
        setProposedPlan,
        isProposing,
        scoutGoal,
        setScoutGoal,
        scoutPillar,
        setScoutPillar,
        isCreating,
        showCreateDialog,
        setShowCreateDialog,
        newNoteTitle,
        setNewNoteTitle,
        newNoteContent,
        setNewNoteContent,
        refresh,
        handleProposeMission,
        handleLaunchScout,
        handleVerify,
        handleReject,
        handleRefine,
        handleFlagConflict,
        handleAddNote,
        handleLinkToCanvas,
        handleExportToCohort,
        handleBrainstorm
    }
}
