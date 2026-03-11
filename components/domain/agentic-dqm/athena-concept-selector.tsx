"use client";

import { useState, useEffect } from "react";
import { Search, Check, Loader2, Info } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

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
            <DialogContent className="max-w-2xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold flex items-center gap-2">
                        <Search className="h-5 w-5 text-indigo-500" />
                        Athena Concept Browser
                    </DialogTitle>
                    <DialogDescription className="text-slate-500 dark:text-slate-400">
                        Search and select a more precise OMOP standard concept for this diagnosis or measurement.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex gap-2 my-4">
                    <Input
                        placeholder="Search concepts (e.g. Type 2 Diabetes, Hemoglobin...)"
                        value={query || ''}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch(query)}
                        className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                    />
                    <Button onClick={() => handleSearch(query)} disabled={isLoading} className="bg-indigo-600 hover:bg-indigo-700">
                        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                    </Button>
                </div>

                <ScrollArea className="h-[350px] pr-4">
                    {results.length > 0 ? (
                        <div className="space-y-3">
                            {results.map((concept) => (
                                <div
                                    key={concept.id}
                                    onClick={() => onSelect(concept)}
                                    className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-all group"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                                            {concept.name}
                                        </div>
                                        <Badge variant="secondary" className="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-none font-mono text-[10px]">
                                            {concept.id}
                                        </Badge>
                                    </div>
                                    <div className="flex flex-wrap gap-2 items-center text-xs">
                                        <span className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-slate-600 dark:text-slate-400 font-medium">{concept.metadata?.vocabulary || 'Standard'}</span>
                                        <span className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-slate-600 dark:text-slate-400 font-medium">{concept.metadata?.domain || 'General'}</span>
                                        {concept.metadata?.conceptClass && (
                                            <span className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-slate-600 dark:text-slate-400 font-medium">{concept.metadata.conceptClass}</span>
                                        )}
                                        {concept.metadata?.code && (
                                            <span className="ml-auto text-slate-400 dark:text-slate-500 font-mono">Code: {concept.metadata.code}</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 py-12">
                            <Info className="h-10 w-10 mb-2 opacity-20" />
                            <p>No results found for "{query}"</p>
                        </div>
                    )}
                </ScrollArea>

                <DialogFooter className="border-t border-slate-200 dark:border-slate-800 pt-4">
                    <Button variant="ghost" onClick={onClose} className="text-slate-500">Cancel</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
