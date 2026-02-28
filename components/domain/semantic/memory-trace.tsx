import { useState, useEffect, useCallback } from "react"
import {
    Clock,
    ShieldCheck,
    Activity,
    User,
    HardDrive,
    RefreshCcw,
    Terminal,
    Eye,
    CheckCircle2,
    ShieldAlert,
    AlertCircle,
    Copy,
    ChevronRight,
    Search,
    MessageSquare,
    History,
    Loader2
} from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface MemoryFragment {
    id: string;
    tier: 'ShortTerm' | 'Episodic' | 'LongTerm' | 'Shared';
    agentId: string;
    content: string;
    factCheckStatus: 'Verified' | 'Unverified' | 'Hallucination';
    timestamp: string;
}

export function MemoryTrace() {
    const [memories, setMemories] = useState<MemoryFragment[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchMemories = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/agents/semantic/memory?tier=Shared');
            const data = await res.json();
            if (data.memories) {
                setMemories(data.memories);
            }
        } catch (error) {
            console.error('Failed to trace memories:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchMemories();
    }, [fetchMemories]);

    return (
        <div className="flex flex-col h-full bg-slate-50/50">
            {/* Memory Toolbar */}
            <div className="flex items-center justify-between p-6 border-b border-slate-200 bg-white shadow-sm">
                <div className="flex items-center gap-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            placeholder="Trace agent memories..."
                            className="bg-slate-100 border-none rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500/20 w-64 transition-all"
                        />
                    </div>
                </div>

                <div className="flex gap-4">
                    <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100 text-emerald-700 font-bold text-xs uppercase tracking-widest shadow-none">
                        <ShieldCheck className="h-4 w-4" />
                        Immutable Audit Active
                    </div>
                    <button
                        onClick={fetchMemories}
                        disabled={isLoading}
                        className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition-all text-slate-600 disabled:opacity-50"
                    >
                        <RefreshCcw className={cn("h-5 w-5", isLoading && "animate-spin")} />
                    </button>
                </div>
            </div>

            <div className="p-8 flex-1 overflow-y-auto">
                <div className="max-w-4xl mx-auto space-y-6">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Tracing Shared Memory...</p>
                        </div>
                    ) : memories.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4 border-2 border-dashed border-slate-200 rounded-3xl">
                            <History className="h-12 w-12 text-slate-200" />
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest text-center">
                                No memory fragments trace detected<br />
                                in this temporal window.
                            </p>
                        </div>
                    ) : memories.map((mem) => (
                        <motion.div
                            key={mem.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-white border text-slate-900 border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden relative group"
                        >
                            <div className="flex p-6 items-start gap-6 relative z-10">
                                <div className="flex flex-col items-center gap-1">
                                    <div className={cn(
                                        "p-3 rounded-2xl",
                                        mem.tier === 'Shared' ? "bg-indigo-600 text-white" : mem.tier === 'Episodic' ? "bg-amber-500 text-white" : "bg-slate-600 text-white"
                                    )}>
                                        <History className="h-6 w-6" />
                                    </div>
                                    <div className="h-12 w-px bg-slate-100 mt-1" />
                                </div>

                                <div className="flex-1">
                                    <div className="flex justify-between items-center mb-3">
                                        <div className="flex items-center gap-3">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 font-mono">{mem.id}</span>
                                            <div className={cn(
                                                "px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter",
                                                mem.tier === 'Shared' ? "bg-indigo-100 text-indigo-700" : mem.tier === 'Episodic' ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-700"
                                            )}>
                                                {mem.tier} Tier
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                                                <User className="h-3 w-3" />
                                                {mem.agentId}
                                            </div>
                                        </div>
                                        <div className="text-[10px] font-bold text-slate-300 font-mono tracking-widest">{mem.timestamp}</div>
                                    </div>

                                    <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 text-sm font-medium text-slate-700 leading-relaxed mb-4 relative overflow-hidden group/text">
                                        <MessageSquare className="absolute -bottom-4 -right-4 h-24 w-24 text-slate-200 opacity-20 pointer-events-none" />
                                        {mem.content}
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-tighter border border-emerald-100 rounded-full">
                                                <CheckCircle2 className="h-3 w-3" />
                                                {mem.factCheckStatus}
                                            </div>
                                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 border-l border-slate-200">
                                                Distributed Shared Memory Sync
                                            </div>
                                        </div>
                                        <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                                            <Terminal className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    )
}
