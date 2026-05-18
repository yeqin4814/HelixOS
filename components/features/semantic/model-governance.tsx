import { useState, useEffect, useCallback } from "react"
import {
    Database,
    ShieldCheck,
    Link2,
    Box,
    Plus,
    BookOpen,
    Code2,
    CheckCircle2,
    AlertCircle,
    ArrowRightCircle,
    Copy,
    ChevronRight,
    Search,
    Loader2
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { SemanticModel } from "@/lib/domain/semantic-types"

export function ModelGovernance() {
    const [models, setModels] = useState<SemanticModel[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedModel, setSelectedModel] = useState<SemanticModel | null>(null);

    const fetchModels = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/agents/semantic/models');
            const data = await res.json();
            if (data.models) {
                setModels(data.models);
                if (data.models.length > 0 && !selectedModel) {
                    setSelectedModel(data.models[0]);
                }
            }
        } catch (error) {
            console.error('Failed to fetch semantic models:', error);
        } finally {
            setIsLoading(false);
        }
    }, [selectedModel]);

    useEffect(() => {
        fetchModels();
    }, [fetchModels]);

    return (
        <div className="flex flex-col h-full bg-slate-50/50">
            {/* Model Toolbar */}
            <div className="flex items-center justify-between p-6 border-b border-slate-200 bg-white shadow-sm">
                <div className="flex items-center gap-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            placeholder="Filter semantic models..."
                            className="bg-slate-100 border-none rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500/20 w-64 transition-all"
                        />
                    </div>
                </div>

                <div className="flex gap-3">
                    <button className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-slate-900 shadow-md transition-all">
                        <Code2 className="h-4 w-4" />
                        SQL / Logic Explorer
                    </button>
                    <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-indigo-700 shadow-md transition-all">
                        <Plus className="h-4 w-4" />
                        New Model
                    </button>
                </div>
            </div>

            <div className="flex p-8 gap-8 flex-1 overflow-hidden">
                {/* Model List */}
                <div className="w-1/2 flex flex-col gap-4 overflow-y-auto pr-4">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
                            <p className="text-sm font-bold text-slate-400">Loading Semantic substrate...</p>
                        </div>
                    ) : models.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4 border-2 border-dashed border-slate-200 rounded-lg">
                            <Database className="h-10 w-10 text-slate-200" />
                            <p className="text-sm font-bold text-slate-400">No models certified</p>
                        </div>
                    ) : (
                        models.map((model) => (
                            <motion.div
                                key={model.id}
                                onClick={() => setSelectedModel(model)}
                                className={cn(
                                    "p-6 rounded-lg border transition-all cursor-pointer group flex items-start gap-4",
                                    selectedModel?.id === model.id
                                        ? "bg-indigo-50 border-indigo-200 shadow-md"
                                        : "bg-white border-slate-200 hover:border-indigo-200 shadow-sm"
                                )}
                            >
                                <div className={cn(
                                    "p-3 rounded-lg transition-colors",
                                    selectedModel?.id === model.id ? "bg-indigo-100 text-indigo-600" : "bg-slate-100 text-slate-400"
                                )}>
                                    <Database className="h-6 w-6" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-center mb-1 text-slate-900">
                                        <h4 className="font-black tracking-tight text-slate-900 leading-none">{model.name}</h4>
                                        <div className={cn(
                                            "px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter",
                                            model.status === 'Certified' || model.status === 'Verified' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                                        )}>
                                            {model.status || 'Draft'}
                                        </div>
                                    </div>
                                    <div className="text-[11px] font-bold text-slate-400 font-mono mb-2 uppercase tracking-widest">{model.id}</div>
                                    <div className="flex items-center gap-3 text-xs font-bold text-slate-500 uppercase tracking-tighter">
                                        <div className="flex items-center gap-1">
                                            <Box className="h-3 w-3" />
                                            {model.ontologyStandard} ({model.HDO_CURIE})
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Link2 className="h-3 w-3" />
                                            Linked to core ontologies
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>

                {/* Model Detail View */}
                <div className="w-1/2 bg-white rounded-lg border border-slate-200 shadow-lg p-8 flex flex-col relative overflow-hidden">
                    <AnimatePresence mode="wait">
                        {selectedModel ? (
                            <motion.div
                                key={selectedModel.id}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="flex flex-col h-full"
                            >
                                <div className="flex justify-between items-start mb-8 text-slate-900">
                                    <div>
                                        <h2 className="text-2xl font-black tracking-tight text-indigo-950 mb-1">{selectedModel.name}</h2>
                                        <div className="flex items-center gap-2 text-sm font-bold text-slate-400 uppercase tracking-widest leading-none">
                                            Semantic Logic Rule #8.1
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition-all text-slate-600">
                                            <Copy className="h-5 w-5" />
                                        </button>
                                        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-indigo-700 shadow-md transition-all">
                                            <ShieldCheck className="h-5 w-5" />
                                            Certify Substrate
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-6 flex-1 overflow-y-auto pr-4">
                                    <section>
                                        <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
                                            <Code2 className="h-3 w-3" />
                                            Codified Logic Definition
                                        </h5>
                                        <div className="bg-slate-900 rounded-lg p-6 font-mono text-sm text-indigo-200 relative group">
                                            <code>{selectedModel.definition}</code>
                                            <div className="absolute top-4 right-4 p-1 rounded bg-slate-800 text-slate-500 opacity-0 group-hover:opacity-100 transition-all cursor-pointer hover:text-white">
                                                <ChevronRight className="h-4 w-4" />
                                            </div>
                                        </div>
                                    </section>

                                    <section>
                                        <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
                                            <BookOpen className="h-3 w-3" />
                                            Ontology Standard & CURIE
                                        </h5>
                                        <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-lg flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                                                    <Box className="h-5 w-5" />
                                                </div>
                                                <div>
                                                    <div className="text-sm font-black text-indigo-950 uppercase">{selectedModel.ontologyStandard}</div>
                                                    <div className="text-xs font-bold text-indigo-600/70">{selectedModel.HDO_CURIE}</div>
                                                </div>
                                            </div>
                                            <button className="text-xs font-black text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1">
                                                Browse Schema
                                                <ArrowRightCircle className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </section>

                                    <section className="bg-emerald-50/30 border border-emerald-100 rounded-lg p-6">
                                        <div className="flex items-center gap-2 mb-4">
                                            <CheckCircle2 className="h-4 w-4 text-success" />
                                            <h5 className="text-xs font-black uppercase tracking-widest text-emerald-900 shadow-none">Semantic Lineage Impact</h5>
                                        </div>
                                        <p className="text-sm font-medium text-slate-600 leading-relaxed">
                                            This metric logic impacts downstream Oncology Cohort and Clinical Insights dashboards.
                                            Agents will automatically use this rule for any &apos;Drop Rate&apos; or &apos;Retention %&apos; requests.
                                        </p>
                                    </section>
                                </div>
                            </motion.div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-center p-12 opacity-40">
                                <div className="p-8 bg-slate-100 rounded-full mb-6">
                                    <Database className="h-16 w-16 text-slate-300" />
                                </div>
                                <h3 className="text-xl font-black text-slate-500 mb-2">No Model Selected</h3>
                                <p className="text-sm font-medium text-slate-400 max-w-[280px]">Select a semantic rule from the left to manage agentic logic and ontology mappings.</p>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    )
}


