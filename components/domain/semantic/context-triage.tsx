import { useState, useEffect, useCallback } from "react"
import {
    Database,
    ShieldCheck,
    BookOpen,
    Settings,
    Plus,
    Search,
    Filter,
    CheckCircle2,
    Clock,
    Tag,
    Layers,
    ExternalLink,
    Loader2
} from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { ContextNode } from "@/lib/domain/semantic-types"

export function ContextTriage() {
    const [nodes, setNodes] = useState<ContextNode[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState<string>("All")

    const fetchNodes = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`/api/agents/semantic/context?type=${filter === 'All' ? '' : filter}`);
            const data = await res.json();
            if (data.nodes) {
                setNodes(data.nodes);
            }
        } catch (error) {
            console.error('Failed to fetch context nodes:', error);
        } finally {
            setIsLoading(false);
        }
    }, [filter]);

    useEffect(() => {
        fetchNodes();
    }, [fetchNodes]);

    return (
        <div className="flex flex-col h-full bg-slate-50/50">
            {/* Context Toolbar */}
            <div className="flex items-center justify-between p-6 border-b border-slate-200 bg-white shadow-sm">
                <div className="flex items-center gap-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            placeholder="Filter context nodes..."
                            className="bg-slate-100 border-none rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500/20 w-64 transition-all"
                        />
                    </div>
                    <div className="flex bg-slate-100 p-1 rounded-lg">
                        {["All", "Collection", "Team", "Theme"].map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setFilter(cat)}
                                className={cn(
                                    "px-3 py-1 text-xs font-bold rounded-md transition-all",
                                    filter === cat ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                                )}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-indigo-700 shadow-md transition-all">
                    <Plus className="h-4 w-4" />
                    Engineer New Context
                </button>
            </div>

            {/* Context Grid */}
            <div className="flex-1 overflow-auto p-8">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-40 gap-4">
                        <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
                        <p className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Synchronizing Substrate...</p>
                    </div>
                ) : nodes.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-40 gap-4 border-2 border-dashed border-slate-200 rounded-3xl">
                        <Layers className="h-12 w-12 text-slate-200" />
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest text-center">
                            No context nodes engineered<br />
                            for this tier.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {nodes.map((node) => (
                            <motion.div
                                key={node.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white border text-slate-900 border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all group cursor-pointer"
                            >
                                <div className="flex justify-between items-start mb-4 text-slate-900">
                                    <div className={cn(
                                        "p-2 rounded-xl text-white",
                                        node.type === 'Collection' ? "bg-indigo-500" : node.type === 'Team' ? "bg-emerald-500" : "bg-amber-500"
                                    )}>
                                        {node.type === 'Collection' ? <Layers className="h-5 w-5" /> : node.type === 'Team' ? <ShieldCheck className="h-5 w-5" /> : <Tag className="h-5 w-5" />}
                                    </div>
                                    <div className={cn(
                                        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter",
                                        node.status === 'Certified' || node.status === 'Blessed' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                                    )}>
                                        {node.status}
                                    </div>
                                </div>

                                <h3 className="text-lg font-black tracking-tight text-slate-900 mb-2 truncate">
                                    {node.name}
                                </h3>
                                <p className="text-slate-500 text-sm font-medium line-clamp-2 mb-4 leading-relaxed">
                                    {node.description}
                                </p>

                                <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
                                    <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                        <Clock className="h-3 w-3" />
                                        {new Date().toLocaleDateString()}
                                    </div>
                                    <button className="text-indigo-600 hover:text-indigo-800 transition-colors">
                                        <ExternalLink className="h-4 w-4" />
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
