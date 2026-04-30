"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Globe, PanelLeftClose, PanelLeft } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/atomic/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/atomic/tooltip"
import { ResearchScouter } from "../ResearchScouter"
import { FileIngestionZone } from "../FileIngestionZone"
import { DiscoveryGrid } from "../DiscoveryGrid"
import { FindingCard, ResearchNotebook } from "@/types/research"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"

interface ResearchSidebarProps {
  isOpen: boolean
  toggle: () => void
  mode: 'discover' | 'upload'
  setMode: (mode: 'discover' | 'upload') => void
  activeNotebook: ResearchNotebook | undefined
  handleSearch: (query: string) => void
  isSearching: boolean
  results: FindingCard[]
  notebooks: ResearchNotebook[]
  selectedIds: string[]
  toggleSelection: (id: string) => void
  handleBulkCollect: () => void
  addFinding: (cid: string, f: FindingCard) => Promise<boolean>
  setIsNewNotebookDialogOpen: (open: boolean) => void
  selectFinding: (f: FindingCard) => void
}

export function ResearchSidebar({
  isOpen,
  toggle,
  mode,
  setMode,
  activeNotebook,
  handleSearch,
  isSearching,
  results,
  notebooks,
  selectedIds,
  toggleSelection,
  handleBulkCollect,
  addFinding,
  setIsNewNotebookDialogOpen,
  selectFinding
}: ResearchSidebarProps) {
  const feedback = useFeedback()
  return (
    <AnimatePresence mode="popLayout">
      {isOpen ? (
        <motion.div 
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: "400px", opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          className="border-r border-border bg-muted/5 flex flex-col overflow-hidden relative"
        >
          <div className="p-6 border-b border-border bg-background/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                <Globe className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-foreground">Evidence Search</h3>
                <p className="text-[9px] font-black uppercase tracking-tighter text-muted-foreground/60">Global Discovery Agent</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={toggle} className="h-8 w-8 rounded-lg hover:bg-muted/50 transition-colors">
              <PanelLeftClose className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="p-6 border-b border-border bg-background/40 backdrop-blur-sm">
            <Tabs value={mode} onValueChange={(v) => setMode(v as any)} className="w-full">
              <TabsList className="grid w-full grid-cols-2 h-9 bg-muted/50 p-1 rounded-xl mb-6">
                <TabsTrigger value="discover" className="text-[11px] font-black uppercase tracking-widest rounded-lg transition-all data-[state=active]:bg-primary/10 data-[state=active]:text-primary">Global Discover</TabsTrigger>
                <TabsTrigger value="upload" className="text-[11px] font-black uppercase tracking-widest rounded-lg transition-all data-[state=active]:bg-success/10 data-[state=active]:text-success">Local Files</TabsTrigger>
              </TabsList>
              <TabsContent value="discover" className="mt-0 focus-visible:ring-0">
                <ResearchScouter 
                  onSearch={handleSearch}
                  isSearching={isSearching}
                />
              </TabsContent>
              <TabsContent value="upload" className="mt-0 focus-visible:ring-0">
                <FileIngestionZone 
                  notebookId={activeNotebook?.id || ""} 
                />
              </TabsContent>
            </Tabs>
          </div>

          <ScrollArea className="flex-1">
            <div className="px-6 py-8">
              <div className="flex items-center justify-between mb-6 px-2">
                 <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Discovery Feed</h5>
                 {results.length > 0 && (
                    <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest bg-success/5 text-emerald-600 border-success/20 px-3">
                      {results.length} Found
                    </Badge>
                 )}
              </div>
              <DiscoveryGrid 
                results={results}
                notebooks={notebooks}
                isSearching={isSearching}
                selectedIds={selectedIds}
                onToggleSelection={toggleSelection}
                onBulkCollect={handleBulkCollect}
                onFeedback={(id, pos) => feedback.setSuccess(pos ? "Prioritized content" : "Minimized content")}
                onCollect={async (f, cid) => { 
                  if (cid) await addFinding(cid, f)
                  else if (activeNotebook?.id) await addFinding(activeNotebook.id, f)
                  else setIsNewNotebookDialogOpen(true)
                }}
                onNewNotebook={() => setIsNewNotebookDialogOpen(true)}
                onFindingSelect={selectFinding}
                forcedView="grid"
                compactView={true}
              />
            </div>
            <InlineStatus feedback={feedback.feedback} />
          </ScrollArea>
        </motion.div>
      ) : (
        <div className="w-14 border-r border-border bg-muted/5 flex flex-col items-center py-6 gap-6">
          <TooltipProvider>
            <Tooltip>
               <TooltipTrigger asChild>
                 <Button variant="ghost" size="icon" onClick={toggle} className="h-10 w-10 rounded-xl hover:bg-primary/5 hover:text-primary transition-all">
                    <PanelLeft className="w-5 h-5" />
                 </Button>
               </TooltipTrigger>
               <TooltipContent side="right">Open Discovery Sidebar</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <div className="h-px w-8 bg-border" />
          <TooltipProvider>
            <Tooltip>
               <TooltipTrigger asChild>
                 <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-muted-foreground hover:text-primary">
                    <Globe className="w-5 h-5" />
                 </Button>
               </TooltipTrigger>
               <TooltipContent side="right">Quick Search</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      )}
    </AnimatePresence>
  )
}
