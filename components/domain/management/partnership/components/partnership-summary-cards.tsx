"use client"

import React from 'react';
import { Users, TrendingUp, Target, KanbanSquare, ShieldAlert } from 'lucide-react';
import { VendorData } from '../types';

interface PartnershipSummaryCardsProps {
    vendors: VendorData[];
    pipelineCount: number;
    atRiskCount: number;
}

export function PartnershipSummaryCards({ vendors, pipelineCount, atRiskCount }: PartnershipSummaryCardsProps) {
    const assetCount = vendors.reduce((acc, v) => acc + v.assets, 0);

    return (
        <div className="grid grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl border border-border bg-card glass shadow-sm group hover:border-primary/50 transition-all hover:shadow-md">
                <div className="flex items-center gap-3 mb-4">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 group-hover:scale-110 transition-transform">
                        <Users className="h-5 w-5 text-primary" />
                    </div>
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Active Catalog</h4>
                </div>
                <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-heading font-black tracking-tight">{vendors.length}</span>
                    <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-0.5"><TrendingUp className="h-3 w-3" /> 2 Strategic</span>
                </div>
            </div>

            <div className="p-6 rounded-2xl border border-border bg-card glass shadow-sm group hover:border-orange-500/50 transition-all hover:shadow-md">
                <div className="flex items-center gap-3 mb-4">
                    <div className="h-10 w-10 rounded-xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20 group-hover:scale-110 transition-transform">
                        <Target className="h-5 w-5 text-orange-500" />
                    </div>
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Assets Under License</h4>
                </div>
                <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-heading font-black tracking-tight">{assetCount}</span>
                    <span className="text-[10px] font-bold text-muted-foreground">Active Usage</span>
                </div>
            </div>

            <div className="p-6 rounded-2xl border border-border bg-card glass shadow-sm group hover:border-blue-500/50 transition-all hover:shadow-md">
                <div className="flex items-center gap-3 mb-4">
                    <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 group-hover:scale-110 transition-transform">
                        <KanbanSquare className="h-5 w-5 text-blue-500" />
                    </div>
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Active Pipeline</h4>
                </div>
                <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-heading font-black tracking-tight">{pipelineCount}</span>
                    <span className="text-[10px] font-bold text-blue-500">In assessment</span>
                </div>
            </div>

            <div className="p-6 rounded-2xl border border-border bg-card glass shadow-sm ring-1 ring-red-500/10 group hover:ring-red-500/30 transition-all">
                <div className="flex items-center gap-3 mb-4">
                    <div className="h-10 w-10 rounded-xl bg-red-500/10 flex items-center justify-center border border-red-500/20 group-hover:scale-110 transition-transform flex-shrink-0">
                        <ShieldAlert className="h-5 w-5 text-red-500" />
                    </div>
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">At-Risk Contracts</h4>
                </div>
                <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-heading font-black tracking-tight">{atRiskCount}</span>
                    <button className="text-[10px] font-bold text-red-500 underline hover:text-red-400 focus-visible:ring-1 focus-visible:ring-red-500 rounded outline-none transition-colors">Review Funnel</button>
                </div>
            </div>
        </div>
    );
}
