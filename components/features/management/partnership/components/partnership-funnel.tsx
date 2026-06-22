"use client"

import React from 'react';
import { KanbanSquare, X, Maximize2, Sparkles } from 'lucide-react';
import { Card, CardContent } from "@/components/atomic/card";
import { cn } from '@/lib/utils';
import { VendorData, FunnelStageConfig } from '../types';
import { CLASSIFICATION_COLORS } from '../mock-data';

interface PartnershipFunnelProps {
    vendors: VendorData[];
    stages: FunnelStageConfig[];
    pipelineVendorIds: Set<string>;
    selectedFunnelVendorId: string | null;
    onSelectFunnelVendor: (vendor: VendorData | null) => void;
    onRemoveFromPipeline: (id: string, e: React.MouseEvent) => void;
    onAIAction: (type: "EVALUATE" | "REMEDIATE" | "OUTREACH" | "SENTIMENT", label: string, vId: string, vName: string) => void;
}

export function PartnershipFunnel({
    vendors,
    stages,
    pipelineVendorIds,
    selectedFunnelVendorId,
    onSelectFunnelVendor,
    onRemoveFromPipeline,
    onAIAction
}: PartnershipFunnelProps) {
    return (
        <div className="bg-card glass border border-border/50 rounded-lg p-6 shadow-sm flex flex-col min-h-[700px]">
            <div className="mb-6 border-b border-border pb-6 flex items-center justify-between">
                <div>
                    <h3 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-3">
                        <KanbanSquare className="h-7 w-7 text-primary" />
                        Pipeline Funnel Kanban
                    </h3>
                    <p className="text-sm text-muted-foreground mt-2 max-w-2xl">Manage candidate providers progressing through the partnership lifecycle.</p>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Active Pipeline</span>
                    <span className="text-2xl font-black">{pipelineVendorIds.size} Orgs</span>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 pb-2 flex-1 items-start">
                {stages.map((stageEntry, idx) => {
                    const stageVendors = vendors.filter(v => pipelineVendorIds.has(v.id) && v.stage === stageEntry.stage);

                    return (
                        <div key={stageEntry.stage} className="min-w-0 bg-muted/30 rounded-lg p-3 border border-border flex flex-col max-h-[600px] overflow-hidden group/stage">
                            <div className="mb-4">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="h-6 w-6 rounded-md bg-muted flex items-center justify-center text-[10px] font-black">{idx + 1}</div>
                                        <h4 className="text-xs font-bold uppercase tracking-widest">{stageEntry.stage}</h4>
                                    </div>
                                    <span className="text-xs font-bold text-muted-foreground bg-border px-2 py-0.5 rounded-full">{stageVendors.length}</span>
                                </div>
                                <p className="text-[10px] text-muted-foreground line-clamp-2 leading-relaxed">{stageEntry.desc}</p>
                            </div>

                            <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-1">
                                {stageVendors.map(v => {
                                    const isSelected = selectedFunnelVendorId === v.id;
                                    return (
                                        <div
                                            key={v.id}
                                            className={cn(
                                                "bg-card border rounded-lg p-3 cursor-pointer transition-all duration-200 group relative outline-none focus-visible:ring-2 focus-visible:ring-primary",
                                                isSelected ? "border-primary shadow-md ring-1 ring-primary/20 scale-[1.02]" : "border-border hover:border-primary/40 hover:shadow-sm"
                                            )}
                                            onClick={() => onSelectFunnelVendor(isSelected ? null : v)}
                                        >
                                            <button
                                                onClick={(e) => onRemoveFromPipeline(v.id, e)}
                                                className="absolute top-2 right-2 p-1 text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>

                                            <h5 className="font-bold text-sm tracking-tight mb-2 pr-6 flex items-center justify-between gap-1">
                                                <span className="truncate min-w-0">{v.name}</span>
                                                <Maximize2 className="h-3 w-3 shrink-0 text-muted-foreground/30 group-hover:text-primary/50" />
                                            </h5>

                                            <div className="flex items-center gap-2 mb-3">
                                                <span className={cn("text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-widest border", CLASSIFICATION_COLORS[v.classification])}>
                                                    {v.classification.split(' ')[0]}
                                                </span>
                                                <span className="text-[9px] font-bold text-muted-foreground">{v.score} pts</span>
                                            </div>

                                            {isSelected && (
                                                <div className="mt-4 pt-4 border-t border-border animate-in slide-in-from-top-2 duration-300">
                                                    <div className="space-y-3 mb-4">
                                                        <div>
                                                            <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-1">
                                                                <span>Product Ready</span>
                                                                <span className="text-blue-500">{v.productReadiness}%</span>
                                                            </div>
                                                            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                                                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${v.productReadiness}%` }} />
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-1">
                                                                <span>Partnership Readiness</span>
                                                                <span className="text-success">{v.partnershipReadiness}%</span>
                                                            </div>
                                                            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                                                <div className="h-full bg-success rounded-full" style={{ width: `${v.partnershipReadiness}%` }} />
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <span className="text-[9px] font-bold uppercase tracking-widest text-primary flex items-center gap-1 mb-2">
                                                            <Sparkles className="h-3 w-3" /> Agentic Engagement
                                                        </span>
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); onAIAction("EVALUATE", "AI Evaluation", v.id, v.name); }}
                                                            className="w-full text-[9px] font-bold uppercase tracking-widest p-2 bg-muted/50 hover:bg-primary/10 border border-border hover:border-primary/30 rounded-lg text-left transition-colors"
                                                        >
                                                            Trigger Deep Eval
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                                {stageVendors.length === 0 && (
                                    <div className="h-24 rounded-lg border-2 border-dashed border-border flex items-center justify-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">
                                        Empty Stage
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
