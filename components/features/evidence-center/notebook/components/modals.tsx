import React from "react"
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle, 
    DialogDescription,
    DialogFooter 
} from "@/components/atomic/dialog"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { Badge } from "@/components/atomic/badge"
import { 
    BrainCircuit, 
    Activity, 
    Search, 
    Zap, 
    Loader2, 
    FileText, 
    Info, 
    Database 
} from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

const PILLARS = ["Baseline", "Endpoints", "Analytics", "Rationale"] as const;

interface ScoutMissionModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    goal: string
    setGoal: (goal: string) => void
    pillar: string
    setPillar: (pillar: string) => void
    proposedPlan: any
    setProposedPlan: (plan: any) => void
    isProposing: boolean
    onPropose: () => void
    isScouting: boolean
    onLaunch: () => void
}

export function ScoutMissionModal({ 
    open, 
    onOpenChange, 
    goal, 
    setGoal, 
    pillar, 
    setPillar, 
    proposedPlan, 
    setProposedPlan, 
    isProposing, 
    onPropose, 
    isScouting, 
    onLaunch 
}: ScoutMissionModalProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl bg-[#0C0D13] border border-white/10 rounded-[2.5rem] p-10 text-white shadow-2xl overflow-hidden shadow-cyan-900/10">
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#00F2FF] via-[#0066FF] to-transparent opacity-50" />
                
                <DialogHeader className="space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-[#00F2FF]/10 flex items-center justify-center text-[#00F2FF] border border-[#00F2FF]/20">
                            <BrainCircuit className="h-6 w-6" />
                        </div>
                        <div>
                            <DialogTitle className="text-2xl font-bold uppercase tracking-tight leading-none">Evidence Synthesis Mission: {pillar}</DialogTitle>
                            <DialogDescription className="text-[10px] text-white/30 font-bold uppercase tracking-widest mt-2 flex items-center gap-2">
                                <Activity className="h-3 w-3 text-[#00F2FF]" /> Multi-Hop Knowledge Synthesis Initializing
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {!proposedPlan ? (
                    <div className="space-y-8 py-8">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 ml-1">Target Research Pillar</label>
                            <div className="flex flex-wrap gap-2">
                                {PILLARS.map(p => (
                                    <button
                                        key={p}
                                        onClick={() => setPillar(p)}
                                        className={cn(
                                            "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all",
                                            pillar === p ? "bg-[#00F2FF]/10 border-[#00F2FF]/40 text-[#00F2FF]" : "bg-white/[0.02] border-white/10 text-white/40 hover:text-white"
                                        )}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>
                         <div className="space-y-3">
                            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 ml-1">Research Objective</label>
                            <textarea
                                value={goal}
                                onChange={e => setGoal(e.target.value)}
                                placeholder="Describe the clinical evidence or protocol rationale required..."
                                className="w-full h-32 bg-white/[0.02] border border-white/[0.05] rounded-3xl p-6 text-sm font-medium focus:ring-1 focus:ring-[#00F2FF] outline-none resize-none placeholder:text-white/10 text-white/70"
                            />
                        </div>
                    </div>
                ) : (
                    <div className="space-y-8 py-8">
                        <div className="bg-white/[0.02] border border-white/[0.05] rounded-[2rem] p-6 space-y-6">
                            <div className="flex items-center justify-between">
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-[#00F2FF]">Proposed Search Strategy</h4>
                                <Badge variant="outline" className="bg-success/10 border-success/20 text-success font-mono text-[9px]">Synthesis Engine v2.1</Badge>
                            </div>
                            <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                                {proposedPlan.queries.map((q: any, i: number) => (
                                    <motion.div 
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.1 }}
                                        key={i} 
                                        className="flex items-start gap-4 bg-black/40 border border-white/[0.05] rounded-2xl p-4"
                                    >
                                        <div className="h-8 w-8 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                                            <Search className="h-3.5 w-3.5 text-[#00F2FF]/60" />
                                        </div>
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[9px] font-mono text-white/20">AGENT_{i+1}</span>
                                                <Badge variant="outline" className="bg-white/5 border-none text-[8px] font-black uppercase">{q.engine}</Badge>
                                            </div>
                                            <p className="text-xs font-bold text-white tracking-tight">{q.query}</p>
                                            <p className="text-[9px] text-white/30 font-medium truncate w-full">Intent: {q.intent}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                <DialogFooter className="gap-3 sm:gap-0 mt-4 border-t border-white/[0.05] pt-10">
                    {!proposedPlan ? (
                        <Button 
                            className="w-full h-14 bg-white text-black hover:bg-white/90 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-[0_0_30px_rgba(255,255,255,0.1)]"
                            onClick={onPropose}
                            disabled={!goal || isProposing}
                        >
                            {isProposing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Zap className="h-4 w-4 mr-2" />}
                            {isProposing ? "Synthesizing Plan" : "Draft Search Matrix"}
                        </Button>
                    ) : (
                        <div className="flex gap-4 w-full">
                            <Button 
                                variant="outline" 
                                className="flex-1 h-14 rounded-2xl border-white/[0.1] text-white/40 text-[10px] font-black uppercase tracking-widest"
                                onClick={() => setProposedPlan(null)}
                            >
                                Re-Index
                            </Button>
                            <Button 
                                className="flex-1 h-14 bg-white text-black hover:bg-white/90 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-[0_0_30px_rgba(255,255,255,0.1)]"
                                onClick={onLaunch}
                                disabled={isScouting}
                            >
                                {isScouting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <BrainCircuit className="h-4 w-4 mr-2" />}
                                Launch Synthesis
                            </Button>
                        </div>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

interface CreateNoteModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    title: string
    setTitle: (title: string) => void
    content: string
    setContent: (content: string) => void
    isCreating: boolean
    onSave: (title: string, content: string) => void
}

export function CreateNoteModal({ 
    open, 
    onOpenChange, 
    title, 
    setTitle, 
    content, 
    setContent, 
    isCreating, 
    onSave 
}: CreateNoteModalProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl bg-[#0C0D13] border border-white/10 rounded-[2.5rem] p-10 text-white shadow-2xl overflow-hidden shadow-white/5">
                <DialogHeader className="space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center text-white border border-white/10">
                            <FileText className="h-6 w-6" />
                        </div>
                        <div>
                            <DialogTitle className="text-2xl font-bold uppercase tracking-tight leading-none">Protocol Discovery</DialogTitle>
                            <DialogDescription className="text-[10px] text-white/30 font-bold uppercase tracking-widest mt-2 flex items-center gap-2">
                                <Info className="h-3.5 w-3.5" /> Manual Evidence Capture & Rationale Logging
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-6 py-8">
                    <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 ml-1">Observation Title</label>
                        <Input
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="e.g. Logic refinement for outcome persistence"
                            className="h-14 bg-white/[0.02] border-white/[0.05] rounded-2xl text-lg font-bold px-6 text-white placeholder:text-white/5 focus-visible:ring-[#00F2FF]/20"
                        />
                    </div>
                    <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 ml-1">Scientific Context</label>
                        <textarea
                            value={content}
                            onChange={e => setContent(e.target.value)}
                            className="w-full h-64 bg-white/[0.02] border border-white/[0.05] rounded-3xl p-6 text-sm font-medium focus:ring-1 focus:ring-[#00F2FF]/40 outline-none resize-none placeholder:text-white/5 text-white/70 shadow-inner custom-scrollbar"
                            placeholder="Detail your observations, rationale, or extracted results here..."
                        />
                    </div>
                </div>

                <DialogFooter className="mt-4 border-t border-white/[0.05] pt-10">
                    <Button
                        onClick={() => onSave(title, content)}
                        disabled={!title || !content || isCreating}
                        className="w-full h-14 bg-white text-black hover:bg-white/90 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-[0_0_30px_rgba(255,255,255,0.05)]"
                    >
                        {isCreating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Database className="h-4 w-4 mr-2" />}
                        Commit to Research Library
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

interface BrainstormModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    topic: string
    setTopic: (topic: string) => void
    isScouting: boolean
    onBrainstorm: (topic: string) => void
}

export function BrainstormModal({
    open,
    onOpenChange,
    topic,
    setTopic,
    isScouting,
    onBrainstorm
}: BrainstormModalProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl bg-[#0C0D13] border border-white/10 rounded-[2.5rem] p-10 text-white shadow-2xl overflow-hidden shadow-purple-900/10">
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-purple-500 via-indigo-600 to-transparent opacity-50" />
                
                <DialogHeader className="space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.2)]">
                            <BrainCircuit className="h-6 w-6" />
                        </div>
                        <div>
                            <DialogTitle className="text-2xl font-bold uppercase tracking-tight leading-none">Clinical Hypothesis Lab</DialogTitle>
                            <DialogDescription className="text-[10px] text-white/30 font-bold uppercase tracking-widest mt-2 flex items-center gap-2">
                                <Activity className="h-3 w-3 text-purple-500" /> Generative Rationale Exploration Initialized
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-8 py-8">
                    <div className="space-y-3">
                        <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 ml-1">Research Domain / Problem Statement</label>
                        <textarea
                            value={topic}
                            onChange={e => setTopic(e.target.value)}
                            placeholder="State the clinical gap or domain for hypothesis generation..."
                            className="w-full h-40 bg-white/[0.02] border border-white/[0.05] rounded-3xl p-6 text-sm font-medium focus:ring-1 focus:ring-purple-500 outline-none resize-none placeholder:text-white/10 text-white/70 shadow-inner"
                        />
                    </div>
                </div>

                <DialogFooter className="mt-4 border-t border-white/[0.05] pt-10">
                    <Button
                        onClick={() => onBrainstorm(topic)}
                        disabled={!topic || isScouting}
                        className="w-full h-14 bg-white text-black hover:bg-white/90 rounded-2xl font-bold uppercase tracking-widest text-[10px] shadow-[0_0_30px_rgba(168,85,247,0.1)]"
                    >
                        {isScouting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Zap className="h-4 w-4 mr-2 text-purple-600" />}
                        {isScouting ? "Synthesizing Hypotheses" : "Generate 3 Testable Hypotheses"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
