"use client"

import React from 'react';
import { MessageSquare, ArrowUpRight } from 'lucide-react';
import { PartnershipRadar } from '../../partnership-radar';
import { VendorData } from '../types';

interface PartnershipAdvisoryPanelProps {
    selectedVendor: VendorData;
    onAIAction: (type: "EVALUATE" | "REMEDIATE" | "OUTREACH" | "SENTIMENT", label: string, vId: string, vName: string) => void;
}

export function PartnershipAdvisoryPanel({
    selectedVendor,
    onAIAction
}: PartnershipAdvisoryPanelProps) {
    return (
        <div className="col-span-4 space-y-4">
            <div className="p-2 rounded-3xl border border-border bg-card shadow-sm group hover:border-primary/20 transition-colors">
                <PartnershipRadar data={selectedVendor.radar} vendorName={selectedVendor.name} />
            </div>

            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-slate-100 shadow-xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                    <MessageSquare className="h-32 w-32 rotate-12" />
                </div>
                <div className="relative z-10 space-y-6">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">User Sentiment</span>
                        </div>
                        <p className="text-sm font-medium italic text-slate-300">"{selectedVendor.sentiment}"</p>
                    </div>
                    <div className="w-full h-px bg-slate-800" />
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Agentic Partnership Advisory</span>
                        </div>
                        <p className="text-xs leading-relaxed text-slate-300">
                            Evaluate {selectedVendor.name}'s current position as a {selectedVendor.classification}. Consider triggering automated outreach to assess co-investment appetite.
                        </p>
                        <div className="flex flex-col gap-2 mt-4">
                            <button 
                                onClick={() => onAIAction("OUTREACH", "Draft Co-Invest Proposal", selectedVendor.id, selectedVendor.name)} 
                                className="w-full h-8 rounded-lg bg-primary/20 text-primary hover:bg-primary/30 text-[10px] font-bold uppercase tracking-widest transition-colors border border-primary/20 text-left px-3 flex justify-between items-center"
                            >
                                <span>Draft Co-Invest Proposal</span> <ArrowUpRight className="h-3 w-3" />
                            </button>

                            <div className="mt-4 pt-4 border-t border-slate-800 space-y-3">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-2">Outreach & Engagement</span>
                                <button
                                    onClick={() => onAIAction("OUTREACH", "Consolidate Outreach", selectedVendor.id, selectedVendor.name)}
                                    className="w-full h-8 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all text-[10px] font-bold uppercase tracking-widest px-3 flex items-center justify-between"
                                >
                                    <span>Consolidate Outreach</span>
                                    <ArrowUpRight className="h-3 w-3" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
