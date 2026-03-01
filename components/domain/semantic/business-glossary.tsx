"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Search, Tag, User, ChevronRight, LinkIcon, Shield, Sparkles } from "lucide-react";

interface GlossaryTerm {
    id: string;
    term: string;
    abbreviation?: string;
    definition: string;
    domain: string;
    steward: string;
    synonyms?: string[];
    relatedTerms?: string[];
    status: string;
}

const DOMAIN_COLORS: Record<string, string> = {
    Clinical: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    Commercial: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    Regulatory: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    RWE: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
    Safety: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
    Manufacturing: "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20",
    General: "bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20",
};

const STATUS_BADGE: Record<string, string> = {
    Certified: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
    Blessed: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800",
    Experimental: "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800",
    Deprecated: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800",
};

export function BusinessGlossary() {
    const [terms, setTerms] = useState<GlossaryTerm[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [domainFilter, setDomainFilter] = useState<string | null>(null);
    const [selectedTerm, setSelectedTerm] = useState<GlossaryTerm | null>(null);

    useEffect(() => {
        async function loadTerms() {
            try {
                const res = await fetch('/api/agents/semantic/metadata/glossary');
                const data = await res.json();
                setTerms(data.terms || []);
            } catch (error) {
                console.error("Failed to load glossary terms:", error);
            } finally {
                setLoading(false);
            }
        }
        loadTerms();
    }, []);

    const domains = useMemo(() => [...new Set(terms.map(t => t.domain))].sort(), [terms]);

    const filtered = useMemo(() => {
        return terms.filter(t => {
            const matchesSearch = !search ||
                t.term.toLowerCase().includes(search.toLowerCase()) ||
                (t.abbreviation && t.abbreviation.toLowerCase().includes(search.toLowerCase())) ||
                t.definition.toLowerCase().includes(search.toLowerCase());
            const matchesDomain = !domainFilter || t.domain === domainFilter;
            return matchesSearch && matchesDomain;
        });
    }, [terms, search, domainFilter]);

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-sm text-muted-foreground font-medium">Loading Business Glossary...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-full">
            {/* Main Content */}
            <div className="flex-1 p-6 overflow-y-auto">
                {/* Search & Filters */}
                <div className="flex items-center gap-4 mb-6">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search terms, abbreviations, definitions..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full h-10 pl-10 pr-4 rounded-xl border border-border/50 bg-background/80 backdrop-blur-sm text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                        />
                    </div>
                    <div className="flex gap-1.5">
                        <button
                            onClick={() => setDomainFilter(null)}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${!domainFilter
                                ? "bg-foreground text-background shadow-md"
                                : "text-muted-foreground hover:bg-muted/50"
                                }`}
                        >
                            All
                        </button>
                        {domains.map(d => (
                            <button
                                key={d}
                                onClick={() => setDomainFilter(domainFilter === d ? null : d)}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all border ${domainFilter === d
                                    ? DOMAIN_COLORS[d]
                                    : "text-muted-foreground hover:bg-muted/50 border-transparent"
                                    }`}
                            >
                                {d}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Stats Bar */}
                <div className="flex items-center gap-6 mb-6 text-xs text-muted-foreground">
                    <span>{filtered.length} of {terms.length} terms</span>
                    <span>•</span>
                    <span>{terms.filter(t => t.status === 'Certified').length} Certified</span>
                    <span>•</span>
                    <span>{domains.length} domains</span>
                </div>

                {/* Term Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <AnimatePresence mode="popLayout">
                        {filtered.map((term, i) => (
                            <motion.div
                                key={term.id}
                                layout
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.2, delay: i * 0.03 }}
                                onClick={() => setSelectedTerm(term)}
                                className="group cursor-pointer bg-background/80 backdrop-blur-sm border border-border/50 rounded-xl p-5 hover:shadow-lg hover:border-primary/30 transition-all"
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center">
                                            <BookOpen className="w-4 h-4 text-primary" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">
                                                {term.term}
                                            </h3>
                                            {term.abbreviation && (
                                                <span className="text-[10px] font-mono text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded">
                                                    {term.abbreviation}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${STATUS_BADGE[term.status] || ''}`}>
                                            {term.status}
                                        </span>
                                        {(term.domain === 'Clinical' || term.domain === 'RWE') && (
                                            <div className="bg-blue-600 text-white px-1.5 py-0.5 rounded text-[7px] font-black uppercase tracking-widest flex items-center gap-1 shadow-sm">
                                                <Sparkles className="w-2 h-2" /> OMOP
                                            </div>
                                        )}
                                        <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                </div>

                                <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
                                    {term.definition}
                                </p>

                                <div className="flex items-center gap-3">
                                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${DOMAIN_COLORS[term.domain] || ''}`}>
                                        {term.domain}
                                    </span>
                                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                        <User className="w-3 h-3" />
                                        {term.steward}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                {filtered.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                        <BookOpen className="w-12 h-12 mb-4 opacity-20" />
                        <p className="font-medium mb-1">No matching terms</p>
                        <p className="text-sm">Try adjusting your search or filters.</p>
                    </div>
                )}
            </div>

            {/* Detail Panel */}
            <AnimatePresence>
                {selectedTerm && (
                    <motion.div
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: 380, opacity: 1 }}
                        exit={{ width: 0, opacity: 0 }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="border-l border-border/50 bg-background/95 backdrop-blur-md overflow-hidden"
                    >
                        <div className="p-6 w-[380px] h-full overflow-y-auto">
                            <div className="flex items-center justify-between mb-6">
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${DOMAIN_COLORS[selectedTerm.domain] || ''}`}>
                                    {selectedTerm.domain}
                                </span>
                                {(selectedTerm.domain === 'Clinical' || selectedTerm.domain === 'RWE') && (
                                    <div className="bg-blue-600 text-white px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest flex items-center gap-1 shadow-sm">
                                        <Sparkles className="w-2 h-2" /> OMOP Endorsed
                                    </div>
                                )}
                                <button
                                    onClick={() => setSelectedTerm(null)}
                                    className="text-muted-foreground hover:text-foreground p-1 rounded-md hover:bg-muted/50 transition-colors"
                                >
                                    ×
                                </button>
                            </div>

                            <h2 className="text-xl font-bold mb-1">{selectedTerm.term}</h2>
                            {selectedTerm.abbreviation && (
                                <p className="text-sm font-mono text-muted-foreground bg-muted/30 inline-block px-2 py-0.5 rounded mb-4">
                                    {selectedTerm.abbreviation}
                                </p>
                            )}

                            <div className="space-y-6 mt-4">
                                <div>
                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Definition</h4>
                                    <p className="text-sm text-foreground leading-relaxed">{selectedTerm.definition}</p>
                                </div>

                                <div className="flex gap-4">
                                    <div className="flex-1">
                                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Steward</h4>
                                        <div className="flex items-center gap-2 text-sm">
                                            <User className="w-3.5 h-3.5 text-muted-foreground" />
                                            {selectedTerm.steward}
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Status</h4>
                                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${STATUS_BADGE[selectedTerm.status] || ''}`}>
                                            {selectedTerm.status}
                                        </span>
                                    </div>
                                </div>

                                {selectedTerm.synonyms && selectedTerm.synonyms.length > 0 && (
                                    <div>
                                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Synonyms</h4>
                                        <div className="flex flex-wrap gap-1.5">
                                            {selectedTerm.synonyms.map((s, i) => (
                                                <span key={i} className="text-[10px] bg-muted/50 text-muted-foreground px-2 py-1 rounded-md border border-border/50">
                                                    {s}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {selectedTerm.relatedTerms && selectedTerm.relatedTerms.length > 0 && (
                                    <div>
                                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Related Terms</h4>
                                        <div className="space-y-1">
                                            {selectedTerm.relatedTerms.map((rt, i) => (
                                                <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                                                    <LinkIcon className="w-3 h-3" />
                                                    <span>{rt}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
