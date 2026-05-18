"use client";

import React, { useState, useMemo } from "react";
import { Card } from "@/components/atomic/card";
import { Badge } from "@/components/atomic/badge";
import { Button } from "@/components/atomic/button";
import { Input } from "@/components/atomic/input";
import {
    Search,
    Target,
    Activity,
    Database,
    ShieldCheck,
    ChevronRight,
    ArrowUpRight,
    Info,
    SearchX
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MOCK_USE_CASES } from "@/lib/marketplace/use-case-data";
import { MOCK_DATASETS } from "@/packages/core/agents/src/agentic-dqm/data/mocks";
import { motion, AnimatePresence } from "framer-motion";

export function FitLibrary() {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedUseCaseId, setSelectedUseCaseId] = useState<string | null>(MOCK_USE_CASES[0].id);

    const filteredUseCases = useMemo(() => {
        return MOCK_USE_CASES.filter(uc =>
            uc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            uc.category.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery]);

    const selectedUseCase = useMemo(() => {
        return MOCK_USE_CASES.find(uc => uc.id === selectedUseCaseId);
    }, [selectedUseCaseId]);

    const rankedDatasets = useMemo(() => {
        if (!selectedUseCaseId) return [];

        return MOCK_DATASETS
            .map(ds => ({
                ...ds,
                // @ts-expect-error - fitScores is added to mock data
                currentFitScore: ds.fitScores?.[selectedUseCaseId] || (ds.rowCount % 40) + 10
            }))
            .sort((a, b) => b.currentFitScore - a.currentFitScore);
    }, [selectedUseCaseId]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 min-h-[600px]">
            <div className="lg:col-span-4 flex flex-col gap-6">
                <div className="bg-card border border-border rounded-lg p-6 shadow-none overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl -mr-16 -mt-16" />
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-10 w-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-600 border border-indigo-500/20">
                            <Target className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="text-sm font-black text-foreground uppercase tracking-widest">Target Intent</h3>
                            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Select business use case</p>
                        </div>
                    </div>

                    <div className="relative mb-4">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Type use case on your mind…"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 h-11 bg-background/50 border-border text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-indigo-500/30 rounded-lg"
                        />
                    </div>

                    <div className="space-y-2 overflow-y-auto max-h-[500px] pr-2 custom-scrollbar">
                        {filteredUseCases.length > 0 ? (
                            filteredUseCases.map((uc) => (
                                <button
                                    key={uc.id}
                                    onClick={() => setSelectedUseCaseId(uc.id)}
                                    className={cn(
                                        "w-full text-left p-4 rounded-lg border transition-all group",
                                        selectedUseCaseId === uc.id
                                            ? "bg-indigo-600 border-indigo-500 shadow-none dark:shadow-none"
                                            : "bg-background border-border hover:border-indigo-500/50"
                                    )}
                                >
                                    <div className="flex justify-between items-start gap-3">
                                        <div className="flex-1 min-w-0">
                                            <div className={cn(
                                                "text-[8px] font-black uppercase tracking-[0.2em] mb-1.5",
                                                selectedUseCaseId === uc.id ? "text-indigo-100" : "text-indigo-600"
                                            )}>
                                                {uc.category}
                                            </div>
                                            <h4 className={cn(
                                                "text-xs font-bold leading-tight line-clamp-2",
                                                selectedUseCaseId === uc.id ? "text-white" : "text-foreground"
                                            )}>
                                                {uc.title}
                                            </h4>
                                        </div>
                                        <ChevronRight className={cn(
                                            "h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1",
                                            selectedUseCaseId === uc.id ? "text-white" : "text-muted-foreground"
                                        )} />
                                    </div>
                                </button>
                            ))
                        ) : (
                            <div className="py-12 text-center">
                                <SearchX className="h-10 w-10 text-muted-foreground/30 mx-auto mb-4" />
                                <p className="text-sm text-muted-foreground font-medium">No intents found</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Right Column: Ranked Datasets */}
            <div className="lg:col-span-8 space-y-6">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={selectedUseCaseId}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-6"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-black text-foreground tracking-tighter uppercase">Fitness Ranking</h2>
                                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
                                    Optimized for: <span className="font-bold text-indigo-500 tracking-tight">{selectedUseCase?.title}</span>
                                </p>
                            </div>
                            <div className="flex items-center gap-2 bg-background/50 px-3 py-1.5 rounded-lg border border-border">
                                <Info className="h-3.5 w-3.5 text-indigo-500" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Ranked by Fit Score</span>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {rankedDatasets.map((ds, index) => (
                                <Card
                                    key={ds.id}
                                    className="group relative overflow-hidden bg-card border-border hover:border-indigo-500/50 transition-all shadow-none"
                                >
                                    <div className="p-6 flex items-center gap-6">
                                        <div className="flex flex-col items-center justify-center min-w-[60px] h-[60px] rounded-lg bg-background/50 border border-border relative">
                                            <span className="text-xs font-black text-muted-foreground/40 absolute -top-2 -left-2 bg-background px-1.5 border border-border rounded-md">#{index + 1}</span>
                                            <Database className="h-6 w-6 text-foreground/20" />
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="font-black text-foreground uppercase tracking-tight text-sm line-clamp-1">{ds.name}</h3>
                                                {ds.riskLevel === 'Low' && (
                                                    <Badge variant="outline" className="text-[8px] bg-emerald-50 text-emerald-600 border-emerald-200">CERTIFIED</Badge>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                                <span className="flex items-center gap-1.5 font-bold tracking-tight">
                                                    <Activity className="h-3 w-3" />
                                                    {ds.rowCount.toLocaleString()} Rows
                                                </span>
                                                <span className="w-1 h-1 rounded-full bg-border" />
                                                <span className="italic">{ds.source}</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-8 text-right">
                                            <div className="flex flex-col items-end">
                                                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1">Data Trust Index</span>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden hidden md:block">
                                                        <motion.div
                                                            initial={{ width: 0 }}
                                                            animate={{ width: `${ds.currentFitScore}%` }}
                                                            className={cn(
                                                                "h-full rounded-full",
                                                                ds.currentFitScore >= 85 ? "bg-success" :
                                                                    ds.currentFitScore >= 70 ? "bg-warning" :
                                                                        "bg-rose-500"
                                                            )}
                                                        />
                                                    </div>
                                                    <span className={cn(
                                                        "text-2xl font-black tracking-tighter w-14",
                                                        ds.currentFitScore >= 85 ? "text-success" :
                                                            ds.currentFitScore >= 70 ? "text-warning" :
                                                                "text-rose-500"
                                                    )}>
                                                        {ds.currentFitScore}%
                                                    </span>
                                                </div>
                                            </div>

                                            <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-indigo-600 hover:bg-indigo-50 shadow-none">
                                                <ArrowUpRight className="h-5 w-5" />
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Hover Progress Detail */}
                                    <div className="absolute left-0 bottom-0 h-[2px] bg-indigo-500 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
                                </Card>
                            ))}
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
