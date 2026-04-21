import React from "react"
import { cn } from "@/lib/utils"
import { 
    Activity, 
    BrainCircuit, 
    Database, 
    Link, 
    Clock, 
    Plus,
    Target
} from "lucide-react"
import { Badge } from "@/components/atomic/badge"
import { Note } from "../types"
import { motion } from "framer-motion"

interface CardProps {
    note: Note
    isSelected: boolean
    onClick: () => void
}

export function EvidenceCard({ note, isSelected, onClick }: CardProps) {
    const isAgent = note.source === 'agent'
    
    return (
        <motion.div 
            layout
            onClick={onClick}
            className={cn(
                "group relative h-48 bg-slate-900 border transition-all cursor-pointer rounded-2xl p-6 overflow-hidden flex flex-col justify-between hover:shadow-2xl hover:shadow-primary/10 select-none",
                isSelected 
                    ? "border-primary bg-primary/[0.03] shadow-md shadow-primary/20" 
                    : "border-white/5 bg-slate-950/40 hover:bg-slate-800 hover:border-white/10"
            )}
        >
            {/* Header Trace */}
            <div className="flex items-center justify-between z-10">
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "h-8 w-8 rounded-lg flex items-center justify-center border transition-all group-hover:scale-110",
                        isAgent ? "bg-primary/10 text-primary border-primary/20" : "bg-white/5 text-slate-400 border-white/5"
                    )}>
                        {isAgent ? <BrainCircuit className="h-4 w-4" /> : <Database className="h-4 w-4" />}
                    </div>
                    <div>
                        <h4 className={cn(
                            "text-[10px] font-bold uppercase tracking-widest transition-colors",
                            isSelected ? "text-primary" : "text-slate-500 group-focus-within:text-slate-300"
                        )}>
                            {isAgent ? "Agent Inference Trace" : "Researcher Entry"}
                        </h4>
                        <p className="text-[8px] font-mono text-slate-600 uppercase tracking-tighter mt-0.5">ID: {note.id.substring(0, 8)}</p>
                    </div>
                </div>
                <Badge variant="outline" className={cn(
                    "rounded-full bg-slate-950 border-white/5 px-2 py-0 h-5 text-[8px] font-black uppercase tracking-widest",
                    isSelected ? "text-primary border-primary/20" : "text-slate-500"
                )}>
                    {note.metadata?.pillar || "UNALLOCATED"}
                </Badge>
            </div>

            {/* Content Preview - High Contrast */}
            <div className="space-y-2 z-10">
                <h3 className={cn(
                    "text-sm font-bold text-slate-50 uppercase tracking-tight transition-colors leading-tight",
                    isSelected && "text-primary"
                )}>
                    {note.title}
                </h3>
                <p className="text-[11px] text-slate-400 font-medium line-clamp-2 leading-relaxed tracking-tight group-hover:text-slate-300 transition-all">
                    {note.content}
                </p>
            </div>

            {/* Metadata Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-auto opacity-40 group-hover:opacity-100 transition-all z-10">
                    <div className="flex items-center gap-3 text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                        <Clock className="h-3 w-3" />
                        {new Date(note.createdAt).toLocaleDateString()}
                    </div>
                    {note.metadata?.confidence && (
                        <div className="flex items-center gap-2 text-[9px] font-bold text-primary uppercase tracking-widest">
                            {note.metadata.confidence}% Match
                        </div>
                    )}
            </div>

            {/* Selection Glow - Absolute Contrast */}
            {isSelected && (
                <div className="absolute inset-0 bg-primary/[0.02] border border-primary/30 z-0 pointer-events-none" />
            )}
        </motion.div>
    )
}
