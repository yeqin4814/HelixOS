"use client";

import { useState, useEffect } from "react";
import { Search, Check, Loader2, Info } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/atomic/dialog";
import { Button } from "@/components/atomic/button";
import { Input } from "@/components/atomic/input";
import { Badge } from "@/components/atomic/badge";
import { ScrollArea } from "@/components/atomic/scroll-area";

interface AthenaConceptSelectorProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (concept: any) => void;
    initialQuery: string;
}

export function AthenaConceptSelector({
    isOpen,
    onClose,
    onSelect,
    initialQuery
}: AthenaConceptSelectorProps) {
    const [query, setQuery] = useState(initialQuery);
    const [results, setResults] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setQuery(initialQuery);
            handleSearch(initialQuery);
        }
    }, [isOpen, initialQuery]);

    const handleSearch = async (q: string) => {
        if (!q || q.trim().length < 2) return;
        setIsLoading(true);
        try {
            const res = await fetch(`/api/athena?query=${encodeURIComponent(q)}`);
            if (res.ok) {
                const data = await res.json();
                setResults(data);
            }
        } catch (error) {
            console.error("Search failed:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl bg-white/90 dark:bg-slate-950/90 backdrop-blur-2xl border-slate-200/50 dark:border-slate-800/50 shadow-2xl rounded-[2.5rem] p-0 overflow-hidden ring-1 ring-white/20">
                <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-indigo-500/10 to-transparent pointer-events-none" />
                
                <div className="p-8 pb-4 relative z-10">
                    <DialogHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-10 w-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-600/20">
                                <Search className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <DialogTitle className="text-2xl font-black font-heading tracking-tight text-slate-900 dark:text-white">
                                    Athena Genome
                                </DialogTitle>
                                <DialogDescription className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                                    Cross-Domain Concept Reference Engine
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    <div className="flex gap-2 my-6 group/search relative">
                        <div className="absolute inset-0 bg-indigo-500/20 blur-xl opacity-0 group-focus-within/search:opacity-30 transition-opacity duration-500" />
                        <div className="relative flex-1">
                            <Input
                                placeholder="Search conceptual clusters (e.g. Type 2 Diabetes)..."
                                value={query || ''}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch(query)}
                                className="h-12 bg-slate-100/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 rounded-xl px-12 text-sm focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium"
                            />
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        </div>
                        <Button 
                            onClick={() => handleSearch(query)} 
                            disabled={isLoading} 
                            className="h-12 px-6 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-black dark:hover:bg-slate-200 rounded-xl shadow-lg transition-all font-black"
                        >
                            {isLoading ? <Loader2 className="h-4 w-4 animate-spin text-white dark:text-slate-900" /> : "EXECUTE"}
                        </Button>
                    </div>
                </div>

                <div className="px-4 relative z-10">
                    <ScrollArea className="h-[400px] px-4 pb-8 no-scrollbar">
                        {results.length > 0 ? (
                            <div className="space-y-4 pb-10">
                                {results.map((concept) => (
                                    <div
                                        key={concept.id}
                                        onClick={() => onSelect(concept)}
                                        className="p-5 border-2 border-slate-100 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 rounded-2xl hover:border-indigo-500/50 hover:bg-white/80 dark:hover:bg-slate-800/80 cursor-pointer transition-all duration-300 group relative overflow-hidden"
                                    >
                                        <div className="flex justify-between items-start relative z-10">
                                            <div className="space-y-1 max-w-[80%]">
                                                <div className="font-black text-sm tracking-tight text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                                    {concept.name}
                                                </div>
                                                <div className="flex flex-wrap gap-2 items-center">
                                                    <Badge variant="outline" className="text-[8px] font-black tracking-widest px-2 py-0 h-4 rounded-md border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-400">
                                                        {concept.metadata?.vocabulary || 'Standard'}
                                                    </Badge>
                                                    <Badge variant="outline" className="text-[8px] font-black tracking-widest px-2 py-0 h-4 rounded-md border-indigo-100 dark:border-indigo-900/30 bg-indigo-50/50 dark:bg-indigo-900/20 text-indigo-500">
                                                        {concept.metadata?.domain || 'General'}
                                                    </Badge>
                                                    {concept.metadata?.conceptClass && (
                                                        <span className="text-[9px] font-bold text-slate-400">• {concept.metadata.conceptClass}</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end gap-1">
                                                <div className="text-[10px] font-mono font-black text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-1 rounded-lg">
                                                    ID: {concept.id}
                                                </div>
                                                {concept.metadata?.code && (
                                                    <span className="text-[9px] font-mono text-slate-400 tracking-tighter">REF: {concept.metadata.code}</span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="absolute right-0 top-0 h-full w-1.5 bg-indigo-500 scale-y-0 group-hover:scale-y-100 transition-transform origin-top duration-500" />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="h-[300px] flex flex-col items-center justify-center text-center p-12 opacity-50 space-y-4">
                                <Search className="h-12 w-12 text-slate-300 dark:text-slate-700 font-thin" />
                                <div>
                                    <p className="text-sm font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">No active clusters</p>
                                    <p className="text-xs text-slate-400 italic">Adjust parameters to broaden the conceptual search.</p>
                                </div>
                            </div>
                        )}
                    </ScrollArea>
                </div>

                <DialogFooter className="p-6 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-200/50 dark:border-slate-800/50 relative z-10 flex items-center justify-between">
                    <p className="text-[10px] font-bold text-slate-400 tracking-widest font-mono">ENCRYPTION: AES-256-GCM</p>
                    <Button variant="ghost" onClick={onClose} className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-red-500 transition-colors">Abort Session</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
