import { useNotebook } from "./hooks/use-notebook"
import { NotebookShell } from "./components/shell"
import { NotebookSidebar } from "./components/sidebar"
import { EvidenceCard } from "./components/evidence-card"
import { NotebookInspector } from "./components/inspector"
import { ScoutMissionModal, CreateNoteModal, BrainstormModal } from "./components/modals"
import { useState } from "react"
import { Search, Sparkles, Target, Activity, MoreVertical, Plus, BookOpen, Globe } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/atomic/input"
import { Button } from "@/components/atomic/button"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { Badge } from "@/components/atomic/badge"
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/atomic/tooltip"
import { AnimatePresence, motion } from "framer-motion"

interface ResearchNotebookViewProps {
    notebookId: string
    className?: string
    hideHeader?: boolean
}

export function ResearchNotebookView({ notebookId, className, hideHeader = false }: ResearchNotebookViewProps) {
    const {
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
        isSearching,
        isScoutMode,
        setIsScoutMode,
        isScouting,
        refresh,
        handleVerify,
        handleReject,
        handleRefine,
        handleFlagConflict,
        showCreateDialog,
        setShowCreateDialog,
        newNoteTitle,
        setNewNoteTitle,
        newNoteContent,
        setNewNoteContent,
        handleAddNote,
        showScoutMission,
        setShowScoutMission,
        scoutGoal,
        setScoutGoal,
        scoutPillar,
        setScoutPillar,
        proposedPlan,
        setProposedPlan,
        isProposing,
        handleProposeMission,
        handleLaunchScout,
        handleLinkToCanvas,
        isCreating,
        notes,
        discoveryResults,
        handleExportToCohort,
        handleBrainstorm
    } = useNotebook(notebookId)
    
    const [showBrainstorm, setShowBrainstorm] = useState(false)
    const [brainstormTopic, setBrainstormTopic] = useState("")

    return (
        <TooltipProvider>
            <NotebookShell 
                isScoutMode={isScoutMode}
                setIsScoutMode={setIsScoutMode}
                setShowCreateDialog={setShowCreateDialog}
                hideHeader={hideHeader}
                className={className}
            >
                <div className="flex h-full w-full bg-slate-950 overflow-hidden relative z-10">
                    <NotebookSidebar 
                        notes={notes}
                        selectedPillar={selectedPillar}
                        setSelectedPillar={setSelectedPillar}
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                        isScouting={isScouting}
                        refresh={refresh}
                        onBrainstormClick={() => setShowBrainstorm(true)}
                    />

                    <section className="flex-1 flex flex-col min-w-0 bg-transparent border-r border-white/5 relative z-10 transition-all duration-500">
                        {/* Unified Knowledge Scan Bar - Absolute Contrast */}
                        <div className="px-8 py-5 border-b border-white/5 flex items-center gap-6 bg-slate-950 items-center justify-between shadow-2xl">
                            <div className="relative group flex-1 max-w-2xl">
                                <Search className={cn(
                                    "absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 transition-all duration-300", 
                                    isSearching ? "text-primary animate-pulse" : "text-slate-500 group-focus-within:text-primary"
                                )} />
                                <Input
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    data-testid="scout-search-input"
                                    placeholder={discoveryMode ? "Scan External Global Intelligence..." : "Search local evidence..."}
                                    className="pl-12 h-11 bg-slate-900 border-white/10 rounded-xl text-xs font-bold tracking-tight focus-visible:ring-primary/40 transition-all placeholder:text-slate-700 focus-visible:bg-slate-800 text-slate-100 text-sm"
                                />
                            </div>
                            <div className="flex items-center gap-3">
                                <Button 
                                    variant={discoveryMode ? "default" : "outline"}
                                    onClick={() => setDiscoveryMode(!discoveryMode)}
                                    data-testid="scout-submit-button"
                                    className={cn(
                                        "rounded-xl h-11 px-6 border-white/10 text-[9px] font-black uppercase tracking-[0.2em] gap-3 transition-all shrink-0",
                                        discoveryMode ? "bg-primary text-white border-primary" : "bg-slate-900 text-slate-400 hover:text-white"
                                    )}
                                >
                                    <Sparkles className={cn("h-3.5 w-3.5", discoveryMode && "animate-pulse")} />
                                    {discoveryMode ? "Active" : "Discovery"}
                                </Button>
                                {hideHeader && (
                                    <button 
                                        id="add-evidence-trigger-native"
                                        onClick={() => setShowCreateDialog(true)}
                                        data-testid="new-notebook-button"
                                        className="h-11 px-5 rounded-xl bg-primary text-white hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 font-black uppercase tracking-widest text-[9px] gap-2 flex items-center justify-center"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        Add Evidence
                                    </button>
                                )}
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-11 w-11 rounded-xl bg-slate-900 border-white/10 text-slate-400 hover:text-primary transition-all"
                                    onClick={() => refresh()}
                                >
                                    <Activity className={cn("h-4 w-4", isLoading && "animate-spin")} />
                                </Button>
                            </div>
                        </div>

                        <ScrollArea className="flex-1">
                            <div className="p-8 space-y-8">
                                {activeTab === "missions" ? (
                                    <div className="space-y-8">
                                        <div className="flex items-center justify-between px-3">
                                            <div className="space-y-2">
                                                <h2 className="text-xl font-bold uppercase tracking-tight text-slate-50 leading-none">Mission Logs</h2>
                                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest bg-slate-900/40 px-3 py-1.5 rounded-lg border border-white/5">Authenticated Agents Context: {notebookId}</p>
                                            </div>
                                            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30 px-5 py-2 flex items-center gap-3 rounded-2xl uppercase text-[9px] font-bold tracking-widest shadow-xl shadow-primary/10 overflow-hidden relative">
                                                <div className="h-2 w-2 rounded-full bg-primary animate-pulse relative z-10" />
                                                <span className="relative z-10">Agent Connectivity Active</span>
                                                <div className="absolute inset-0 bg-primary/5 animate-shimmer scale-150 rotate-12" />
                                            </Badge>
                                        </div>
                                        <div className="grid gap-4">
                                            {notes.filter(n => n.source === 'agent' && n.metadata?.thread_id).length > 0 ? (
                                                notes.filter(n => n.source === 'agent' && n.metadata?.thread_id).map(mission => (
                                                    <motion.div 
                                                        key={mission.id} 
                                                        initial={{ opacity: 0, y: 10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        className="p-8 bg-slate-900 border border-white/10 rounded-3xl flex items-center justify-between group hover:border-primary/40 transition-all cursor-default relative overflow-hidden backdrop-blur-3xl shadow-xl shadow-slate-950"
                                                    >
                                                        <div className="flex items-center gap-8 relative z-10">
                                                            <div className="h-14 w-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center relative overflow-hidden group-hover:bg-primary/20 transition-all shadow-inner">
                                                                <Activity className={cn("h-6 w-6 text-primary transition-all group-hover:scale-110", isScouting && "animate-pulse")} />
                                                            </div>
                                                            <div>
                                                                <div className="flex items-center gap-3">
                                                                    <div className="h-1.5 w-1.5 rounded-full bg-success shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary/80">Mission Trace</h4>
                                                                    <span className="text-[9px] font-mono text-slate-700 bg-black/20 px-2 py-0.5 rounded border border-white/5">ID: {mission.id.substring(0, 8)}</span>
                                                                </div>
                                                                <p className="text-lg font-bold text-slate-50 mt-1 uppercase tracking-tight transition-colors group-hover:text-primary leading-tight">
                                                                    {mission.title || "Untitled Autonomous Probe"}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-10 text-right shrink-0">
                                                            <div className="hidden sm:block">
                                                                <p className="text-[10px] font-bold uppercase tracking-widest text-primary leading-none bg-primary/10 px-3 py-1 rounded-full border border-primary/20">Finalized</p>
                                                                <p className="text-[10px] font-bold text-slate-500 mt-3 uppercase tracking-widest flex items-center justify-end gap-2">
                                                                    <Target className="h-3 w-3" />
                                                                    <span>{mission.metadata?.confidence || 100}% Confidence</span>
                                                                </p>
                                                            </div>
                                                            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl border border-white/5 hover:bg-slate-800 text-slate-600 hover:text-primary transition-all">
                                                                <MoreVertical className="h-5 w-5" />
                                                            </Button>
                                                        </div>
                                                    </motion.div>
                                                ))
                                            ) : (
                                                <div className="h-64 border border-dashed border-white/10 rounded-[3rem] flex flex-col items-center justify-center opacity-30 space-y-6">
                                                    <Activity className="h-10 w-10 text-slate-500" />
                                                    <p className="text-[11px] font-bold uppercase tracking-[0.5em] text-slate-500">No active mission traces found</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                                        <AnimatePresence mode="popLayout">
                                            {isLoading ? (
                                                [1, 2, 3, 4, 5, 6].map(i => (
                                                    <div key={i} className="h-48 rounded-3xl bg-slate-900 border border-white/5 animate-pulse" />
                                                ))
                                            ) : (
                                                <>
                                                    {/* Local Insights */}
                                                    {filteredNotes.map((note) => (
                                                        <EvidenceCard 
                                                            key={note.id} 
                                                            note={note} 
                                                            isSelected={selectedNoteId === note.id}
                                                            onClick={() => setSelectedNoteId(note.id)}
                                                        />
                                                    ))}

                                                    {/* External Global findings if in Discovery mode */}
                                                    {discoveryMode && discoveryResults.external.length > 0 && (
                                                        <div className="col-span-full mt-16 space-y-12">
                                                            <div className="flex items-center gap-4 px-2">
                                                                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                                                                <h3 className="text-[10px] font-bold uppercase tracking-[0.4em] text-primary">Global Intelligence Scan</h3>
                                                                <div className="h-px flex-1 bg-gradient-to-l from-transparent via-white/10 to-transparent" />
                                                            </div>
                                                            <div className="grid grid-cols-1 gap-6">
                                                                {discoveryResults.external.map((finding: any, idx: number) => (
                                                                    <motion.div 
                                                                        key={finding.id || `ext-${idx}`}
                                                                        initial={{ opacity: 0, y: 10 }}
                                                                        animate={{ opacity: 1, y: 0 }}
                                                                        className="p-8 bg-slate-900/60 border border-white/5 rounded-[3rem] backdrop-blur-3xl group hover:border-primary/40 transition-all shadow-2xl relative overflow-hidden"
                                                                    >
                                                                        <div className="flex items-start gap-8">
                                                                            <div className={cn(
                                                                                "h-16 w-16 rounded-2xl flex items-center justify-center shrink-0 border border-white/5",
                                                                                finding.type === 'evidence' ? "bg-indigo-500/10 text-indigo-400" : 
                                                                                finding.type === 'trials' ? "bg-success/10 text-emerald-400" :
                                                                                "bg-warning/10 text-amber-400"
                                                                            )}>
                                                                                {finding.type === 'evidence' ? <BookOpen className="h-7 w-7" /> : 
                                                                                 finding.type === 'trials' ? <Activity className="h-7 w-7" /> :
                                                                                 <Globe className="h-7 w-7" />}
                                                                            </div>
                                                                            <div className="flex-1 space-y-4">
                                                                                <div className="flex items-center justify-between">
                                                                                    <div className="flex items-center gap-4">
                                                                                        <Badge variant="outline" className="bg-white/5 text-slate-300 border-white/10 rounded-lg text-[9px] font-bold tracking-widest uppercase px-3 py-1">
                                                                                            {finding.source}
                                                                                        </Badge>
                                                                                        {finding.relevance && (
                                                                                            <span className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] flex items-center gap-2">
                                                                                                <Target className="h-3 w-3" />
                                                                                                {Math.round(finding.relevance * 100)}% Match
                                                                                            </span>
                                                                                        )}
                                                                                    </div>
                                                                                    <Sparkles className="h-5 w-5 text-primary/40 group-hover:text-primary transition-all duration-700 hover:rotate-12" />
                                                                                </div>
                                                                                <h4 className="text-xl font-bold text-slate-50 uppercase tracking-tight leading-none group-hover:text-white transition-colors">{finding.title}</h4>
                                                                                <div className="text-sm text-slate-400 leading-relaxed font-medium line-clamp-4 group-hover:line-clamp-none transition-all duration-700 bg-slate-950/40 p-6 rounded-2xl border border-white/5">
                                                                                    {finding.description}
                                                                                </div>
                                                                                <div className="flex items-center gap-6 pt-2">
                                                                                    <Button 
                                                                                        variant="ghost" 
                                                                                        className="text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/5 px-2"
                                                                                        onClick={() => handleLinkToCanvas(finding)}
                                                                                        disabled={isCreating}
                                                                                    >
                                                                                        <Plus className={cn("h-3 w-3 mr-2", isCreating && "animate-spin")} /> Link to Canvas
                                                                                    </Button>
                                                                                    <Button variant="ghost" className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-300 px-2">
                                                                                        <MoreVertical className="h-3 w-3" />
                                                                                    </Button>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </motion.div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {filteredNotes.length === 0 && (!discoveryMode || discoveryResults.external.length === 0) && (
                                                        <div className="col-span-full h-[500px] border border-dashed border-white/10 rounded-[4rem] flex flex-col items-center justify-center opacity-30 space-y-6">
                                                            <Target className="h-12 w-12 text-slate-500" />
                                                            <p className="text-[12px] font-bold uppercase tracking-[0.6em] text-slate-400 leading-none">Intelligence Engine Exhausted</p>
                                                            <Button variant="ghost" className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary hover:bg-primary/5 px-8 h-10 rounded-full transition-all border border-primary/20" onClick={() => setSearchQuery("")}>Reinitialize Scanners</Button>
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                )}
                            </div>
                        </ScrollArea>
                    </section>

                    <aside className="w-[480px] flex flex-col overflow-hidden bg-transparent border-l border-white/5">
                        <NotebookInspector 
                            note={selectedNote || null}
                            isScouting={isScouting}
                            handleVerify={handleVerify}
                            handleReject={handleReject}
                            handleRefine={handleRefine}
                            handleFlagConflict={handleFlagConflict}
                            handleExportToCohort={handleExportToCohort}
                        />
                    </aside>
                </div>

                {/* Modals Orchestration */}
                <ScoutMissionModal 
                    open={showScoutMission}
                    onOpenChange={setShowScoutMission}
                    goal={scoutGoal}
                    setGoal={setScoutGoal}
                    pillar={scoutPillar}
                    setPillar={setScoutPillar}
                    proposedPlan={proposedPlan}
                    setProposedPlan={setProposedPlan}
                    isProposing={isProposing}
                    onPropose={handleProposeMission}
                    isScouting={isScouting}
                    onLaunch={handleLaunchScout}
                />

                <CreateNoteModal 
                    open={showCreateDialog}
                    onOpenChange={setShowCreateDialog}
                    title={newNoteTitle} 
                    setTitle={setNewNoteTitle} 
                    content={newNoteContent}
                    setContent={setNewNoteContent}
                    isCreating={isCreating}
                    onSave={handleAddNote}
                />

                <BrainstormModal 
                    open={showBrainstorm}
                    onOpenChange={setShowBrainstorm}
                    topic={brainstormTopic}
                    setTopic={setBrainstormTopic}
                    isScouting={isScouting}
                    onBrainstorm={async (t) => {
                        const success = await handleBrainstorm(t)
                        if (success) setShowBrainstorm(false)
                    }}
                />
            </NotebookShell>
        </TooltipProvider>
    )
}
