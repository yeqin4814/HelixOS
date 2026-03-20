"use client"

import React from 'react';
import { motion } from 'framer-motion';
import { Network, Sparkles, Plus, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { VendorData } from '../types';
import { CLASSIFICATION_COLORS } from '../mock-data';

interface PartnershipLeaderboardProps {
    vendors: VendorData[];
    selectedVendor: VendorData;
    pipelineVendorIds: Set<string>;
    onSelect: (vendor: VendorData) => void;
    onAddToPipeline: (id: string, e: React.MouseEvent) => void;
}

export function PartnershipLeaderboard({
    vendors,
    selectedVendor,
    pipelineVendorIds,
    onSelect,
    onAddToPipeline
}: PartnershipLeaderboardProps) {
    return (
        <div className="col-span-8 space-y-4">
            <div className="flex items-center justify-between mb-2 px-2">
                <div>
                    <h3 className="text-sm font-bold uppercase tracking-widest text-foreground text-wrap-balance">Data Provider Leaderboard</h3>
                    <p className="text-xs text-muted-foreground mt-1">Select an organization to view deep-dive Advisory insights.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button className="px-3 py-1.5 rounded-lg border border-border bg-background text-[10px] font-bold uppercase tracking-widest hover:bg-accent transition-all flex items-center gap-1">
                        <Search className="h-3 w-3" /> Search
                    </button>
                </div>
            </div>

            <div className="max-h-[600px] overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                {vendors.map((vendor) => (
                    <motion.div
                        key={vendor.id}
                        layoutId={vendor.id}
                        onClick={() => onSelect(vendor)}
                        className={cn(
                            "p-6 rounded-xl border transition-all duration-300 cursor-pointer group outline-none focus-visible:ring-2 focus-visible:ring-primary",
                            selectedVendor.id === vendor.id 
                                ? 'border-primary/50 bg-primary/5 shadow-lg shadow-primary/5 ring-1 ring-primary/20' 
                                : 'border-border bg-card glass hover:border-primary/30 hover:shadow-md'
                        )}
                        role="button"
                        tabIndex={0}
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center border border-border shrink-0">
                                    <Network className={cn("h-6 w-6", vendor.classification === 'Strategic Partner' ? "text-emerald-500" : "text-muted-foreground")} />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold tracking-tight text-foreground flex items-center gap-2 mb-1">{vendor.name}{vendor.classification === 'Strategic Partner' && <Sparkles className="h-3 w-3 text-emerald-500 inline" />}</h4>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-widest", CLASSIFICATION_COLORS[vendor.classification])}>
                                            {vendor.classification}
                                        </span>
                                        <span className="text-[10px] text-muted-foreground">| {vendor.capabilities.join(", ")}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right flex flex-col items-end gap-2">
                                <p className={cn(
                                    "text-2xl font-black tracking-tighter leading-none",
                                    vendor.score < 60 ? 'text-red-500' : 'text-foreground'
                                )}>{vendor.score}</p>

                                {vendor.classification !== 'Strategic Partner' && !pipelineVendorIds.has(vendor.id) && (
                                    <button
                                        onClick={(e) => onAddToPipeline(vendor.id, e)}
                                        className="mt-1 flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50 rounded-md text-[9px] font-bold uppercase tracking-widest transition-colors shadow-sm"
                                    >
                                        <Plus className="h-3 w-3" /> To Pipeline
                                    </button>
                                )}
                                {pipelineVendorIds.has(vendor.id) && (
                                    <span className="mt-1 flex items-center gap-1 px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-muted-foreground bg-muted rounded-md border border-border">
                                        In Pipeline
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-4 gap-4 p-3 bg-muted/30 rounded-xl border border-border/50">
                            <div>
                                <div className="text-[9px] text-muted-foreground font-bold tracking-widest uppercase mb-1">Value Gen.</div>
                                <div className="text-xs font-semibold">{vendor.valueGenerated}</div>
                            </div>
                            <div>
                                <div className="text-[9px] text-muted-foreground font-bold tracking-widest uppercase mb-1">Cost Tier</div>
                                <div className="text-xs font-semibold">{vendor.cost}</div>
                            </div>
                            <div>
                                <div className="text-[9px] text-muted-foreground font-bold tracking-widest uppercase mb-1">Assets Used</div>
                                <div className="text-xs font-semibold">{vendor.assets} Datasets</div>
                            </div>
                            <div>
                                <div className="text-[9px] text-muted-foreground font-bold tracking-widest uppercase mb-1">Funnel Stage</div>
                                <div className="text-xs font-semibold">{vendor.stage}</div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
