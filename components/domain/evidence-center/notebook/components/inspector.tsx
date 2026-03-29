import React from "react"
import { cn } from "@/lib/utils"
import { 
    CheckCircle2, 
    TriangleAlert, 
    Trash2, 
    BrainCircuit,
    Database,
    Zap,
    ExternalLink,
    Clock
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Note } from "../types"
import { motion, AnimatePresence } from "framer-motion"

interface InspectorProps {
    note: Note | null
    isScouting: boolean
    handleVerify: (id: string) => void
    handleReject: (id: string) => void
    handleRefine: (id: string, title: string) => void
    handleFlagConflict: (id: string) => void
    handleExportToCohort: (id: string) => void
}

export function NotebookInspector({ 
    note, 
    isScouting, 
    handleVerify, 
    handleReject, 
    handleRefine, 
    handleFlagConflict,
    handleExportToCohort
}: InspectorProps) {
    if (!note) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-8 h-full bg-slate-950/20">
                <div className="h-32 w-32 rounded-full border-2 border-dashed border-white/5 flex items-center justify-center relative overflow-hidden group transition-all group-hover:border-primary/20">
                    <Database className="h-12 w-12 text-slate-800 transition-all group-hover:scale-110 group-hover:text-primary/40" />
                    <div className="absolute inset-0 bg-primary/5 animate-pulse" />
                </div>
                <div className="space-y-3">
                    <p className="text-[11px] font-black uppercase tracking-[0.4em] italic text-slate-500">Awaiting Context</p>
                    <p className="text-[10px] font-medium text-slate-600 uppercase tracking-widest leading-relaxed max-w-[200px]">Select a vector to inspect its evidence integrity</p>
                </div>
            </div>
        )
    }

    const isAgent = note.source === 'agent'

    return (
        <div className="flex-1 flex flex-col min-h-0 bg-slate-900/40 backdrop-blur-3xl border-l border-white/5 h-full relative z-20">
            {/* Inspector Header - High Contrast */}
            <div className="p-10 border-b border-white/5 space-y-6 bg-slate-950/40 backdrop-blur-2xl">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className={cn(
                            "h-12 w-12 rounded-2xl flex items-center justify-center border transition-all",
                            isAgent ? "bg-primary/10 text-primary border-primary/20" : "bg-white/5 text-slate-400 border-white/10"
                        )}>
                            {isAgent ? <BrainCircuit className="h-6 w-6" /> : <Database className="h-6 w-6" />}
                        </div>
                        <div>
                            <h2 className="text-xl font-black uppercase text-slate-50 leading-none tracking-tight italic shrink-0">{note.title}</h2>
                            <div className="flex items-center gap-2 mt-2">
                                <Badge variant="outline" className="rounded-full bg-primary/10 text-primary border-primary/30 text-[9px] font-black uppercase tracking-widest px-3 py-0.5">
                                    {note.metadata?.pillar}
                                </Badge>
                                <span className="text-[10px] font-mono text-slate-500 uppercase font-black tracking-widest bg-slate-950 px-2 py-0.5 rounded-lg">
                                    Conf: {note.metadata?.confidence || 100}%
                                </span>
                            </div>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" className="rounded-xl h-12 w-12 border border-white/5 hover:bg-slate-800 hover:text-primary transition-all shadow-md">
                        <ExternalLink className="h-5 w-5" />
                    </Button>
                </div>
            </div>

            <ScrollArea className="flex-1">
                <div className="p-10 space-y-12">
                    <section className="space-y-6">
                        <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] italic">Evidence Content</h4>
                        <div className="p-8 bg-slate-950/40 border border-white/5 rounded-3xl text-sm leading-relaxed text-slate-100 font-inter italic tracking-tight">
                            {note.content}
                        </div>
                    </section>

                    {note.metadata?.citations && (
                        <section className="space-y-8">
                            <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] italic text-left">Source Integrity</h4>
                            <div className="grid gap-4">
                                {note.metadata.citations.map((cite: any, i: number) => (
                                    <div key={i} className="group p-6 bg-slate-950/40 border border-white/5 rounded-2xl hover:bg-slate-800 hover:border-primary/20 transition-all cursor-pointer">
                                        <div className="flex justify-between items-start gap-4">
                                            <p className="text-xs font-black text-slate-100 uppercase tracking-tight italic group-hover:text-primary transition-colors leading-none">{cite.source}</p>
                                            <Badge className="bg-emerald-500/10 text-emerald-500 border-none text-[8px] font-black uppercase tracking-widest px-2 py-0.5">VERIFIED</Badge>
                                        </div>
                                        <p className="text-[10px] text-slate-500 mt-3 font-mono leading-tight truncate italic transition-colors group-hover:text-slate-300">{cite.url}</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </ScrollArea>

            {/* Verification Console - High Contrast */}
            <div className="p-10 border-t border-white/5 bg-slate-950/60 backdrop-blur-3xl mt-auto z-30 shadow-[0_-20px_50px_rgba(0,0,0,0.4)]">
                <div className="grid grid-cols-2 gap-4">
                    <Button 
                        onClick={() => handleVerify(note.id)}
                        className="rounded-2xl h-14 bg-primary text-white hover:bg-primary/90 text-[11px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all active:scale-95 gap-3"
                    >
                        <CheckCircle2 className="h-5 w-5" />
                        Verify Evidence
                    </Button>
                    <Button 
                        variant="outline"
                        onClick={() => handleFlagConflict(note.id)}
                        className="rounded-2xl h-14 bg-transparent border-white/10 text-[11px] font-black uppercase tracking-widest hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-all gap-3 text-slate-300"
                    >
                        <TriangleAlert className="h-5 w-5" />
                        Flag Conflict
                    </Button>
                </div>
                <div className="mt-6 flex items-center justify-between px-3">
                    <Button variant="ghost" size="sm" onClick={() => handleRefine(note.id, note.title)} className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-500 hover:text-primary transition-all p-0 h-auto">
                        Refine Search Vector
                    </Button>
                    <div className="flex items-center gap-6">
                        {note.metadata?.pico_mapping && (
                            <Button variant="ghost" size="sm" onClick={() => handleExportToCohort(note.id)} className="text-[10px] font-black uppercase tracking-[0.15em] text-primary hover:text-primary group flex items-center gap-2 p-0 h-auto">
                                <Zap className="h-3 w-3 group-hover:animate-pulse" />
                                Export to OMOP Cohort
                            </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => handleReject(note.id)} className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-500 hover:text-destructive transition-all p-0 h-auto">
                            Discard Trace
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
