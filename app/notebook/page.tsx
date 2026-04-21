"use client"

import { useResearchData } from "@/lib/hooks/use-research-data"
import { useResearchGraphActions } from "@/lib/hooks/use-research-graph-actions"
import { useWorkbenchState } from "@/lib/hooks/use-workbench-state"
import { ResearchGraphProvider } from "@/context/research-graph-context"
import { ObsidianShell } from "@/components/features/notebook/ObsidianShell"
import { ModalsContainer } from "@/components/features/notebook/layout/ModalsContainer"
import { SynthesisErrorBoundary } from "@/components/features/notebook/layout/SynthesisErrorBoundary"
import { compoundEvidenceToWiki } from "@/lib/actions/research/wiki-actions"
import { omegaIdeate } from "@/lib/actions/notebook-intelligence"
import { toast } from "sonner"

function ResearchNotebookContent() {
  const research = useResearchData()
  const graph = useResearchGraphActions()
  const workbench = useWorkbenchState()

  // Intelligence Wrappers (Wiring the OmegaWiki Middleware)
  const onSynthesize = async (prompt: string) => {
    if (!research.activeNotebookId || !research.activeNotebook) return
    workbench.setIsThinking(true)
    try {
      const res = await compoundEvidenceToWiki(
        research.activeNotebookId,
        research.activeNotebook.findings || [],
        research.activeNotebook.wikiSections || [],
        prompt
      )

      if (res.success) {
        toast.success("Wiki Synthesis Complete")
        await research.loadNotebooks()
      } else {
        toast.error(res.error || "Synthesis failed")
      }
    } catch (error) {
      toast.error("Librarian synthesis failed")
    } finally {
      workbench.setIsThinking(false)
    }
  }

  const onIdeate = async () => {
    if (!research.activeNotebookId || !research.activeNotebook) return
    workbench.setIsThinking(true)
    try {
      const summaries = research.activeNotebook.wikiSections?.map(s => s.title) || []
      const brief = await omegaIdeate(summaries)
      
      const { createNativeNote } = await import("@/lib/actions/research/native-notebook-actions")
      await createNativeNote(research.activeNotebookId, {
        title: "Strategic Brief: " + new Date().toLocaleDateString(),
        content: brief,
        sourceType: "manual"
      })
      
      toast.success("Strategic Ideation Ingested")
      await research.loadNotebooks()
    } catch (error) {
      toast.error("Ideation failed")
    } finally {
      workbench.setIsThinking(false)
    }
  }

  return (
    <>
      <ObsidianShell
        notebooks={research.notebooks}
        activeNotebook={research.activeNotebook}
        activeNotebookId={research.activeNotebookId}
        onSelectNotebook={research.setActiveNotebookId}
        onNewNotebook={() => workbench.setIsNewNotebookDialogOpen(true)}
        onSearch={async (query: string) => {
          await research.handleSearch(query, (loading) => {
            workbench.setIsThinking(loading)
          })
        }}
        onSynthesize={onSynthesize}
        onIdeate={onIdeate}
        onAddNote={async (content) => {
           if (!research.activeNotebookId) return
           const lines = content.split('\n')
           const title = lines[0].replace(/^#\s+/, '') || 'New Note'
           const { createNativeNote } = await import("@/lib/actions/research/native-notebook-actions")
           await createNativeNote(research.activeNotebookId, { title, content, sourceType: "manual" })
           await research.loadNotebooks()
        }}
         onUpdateSection={async (section) => {
            if (!research.activeNotebookId) return
            await research.updateWikiSection(research.activeNotebookId, section)
         }}
          onDeleteSection={async (id) => {
             if (!research.activeNotebookId) return
             if (Array.isArray(id)) {
               for (const sectionId of id) {
                 await research.deleteWikiSection(research.activeNotebookId, sectionId)
               }
             } else {
               await research.deleteWikiSection(research.activeNotebookId, id)
             }
          }}
         onRemoveSource={async (id, type) => {
            if (!research.activeNotebookId) return
            if (type === 'finding') await research.removeFinding(research.activeNotebookId, id)
            else await research.removeNote(research.activeNotebookId, id)
         }}
         isThinking={workbench.isThinking}
         isSearching={research.isLoading}
         searchResults={research.results}
         graphData={{ nodes: [], links: graph.edges || [] }}
      />

      <ModalsContainer
        isNewNotebookDialogOpen={workbench.isNewNotebookDialogOpen}
        setIsNewNotebookDialogOpen={(open) => workbench.setIsNewNotebookDialogOpen(open)}
        handleCreateNotebook={async (name, desc) => {
          await research.createNotebook(name, desc)
        }}
        selectedFinding={workbench.selectedFinding}
        setSelectedFinding={workbench.setSelectedFinding}
        activeNotebookId={research.activeNotebookId}
        addFinding={research.addFindingToNotebook}
      />
    </>
  )
}

export default function ResearchNotebookPage() {
  return (
    <div className="w-full h-full bg-background text-foreground flex flex-col overflow-hidden">
      {/* Subtle Aesthetic Overlays */}
      <div className="absolute inset-0 bg-gradient-to-tr from-slate-100/40 dark:from-slate-900/40 via-transparent to-primary/5 dark:to-primary/10 pointer-events-none" />
      
      <SynthesisErrorBoundary>
        <ResearchGraphProvider>
          <ResearchNotebookContent />
        </ResearchGraphProvider>
      </SynthesisErrorBoundary>
    </div>
  )
}
