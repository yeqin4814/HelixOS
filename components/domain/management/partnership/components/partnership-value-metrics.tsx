"use client"

import React from 'react';
import { BarChart, TrendingUp, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { VendorData } from '../types';

interface PartnershipValueMetricsProps {
    vendors: VendorData[];
    onAIAction: (type: "EVALUATE" | "REMEDIATE" | "OUTREACH" | "SENTIMENT", label: string, vId: string, vName: string) => void;
}

export function PartnershipValueMetrics({ vendors, onAIAction }: PartnershipValueMetricsProps) {
    return (
        <div className="bg-card glass border border-border/50 rounded-2xl p-8 shadow-sm">
            <div className="mb-8 border-b border-border pb-6 flex items-center justify-between">
                <div>
                    <h3 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-3">
                        <BarChart className="h-7 w-7 text-primary" />
                        Commercial Value Measurement
                    </h3>
                    <p className="text-sm text-muted-foreground mt-2 max-w-2xl text-wrap-balance">Transforming external data from a tactical tool into a strategic commercial weapon.</p>
                </div>
                <button className="px-4 py-2 bg-primary/10 text-primary border border-primary/20 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-primary hover:text-white transition-colors">
                    Download ROI Report
                </button>
            </div>

            <div className="grid grid-cols-12 gap-8">
                <div className="col-span-12 lg:col-span-6 space-y-6">
                    <div className="p-8 rounded-3xl border border-border bg-muted/20 space-y-8">
                        <h3 className="text-sm font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                            <TrendingUp className="h-4 w-4 text-emerald-500" /> Ecosystem ROI Contribution
                        </h3>
                        
                        <div className="space-y-6">
                            {[
                                { label: "Data Asset Reusability", value: "+28%", detail: "Avg. 4.2x reuse per vendor", trend: "up" },
                                { label: "Integration Speed", value: "-42%", detail: "Time to POC completion", trend: "down" },
                                { label: "Co-Investment Flow", value: "$4.1M", detail: "Active partner matching", trend: "up" }
                            ].map((m, i) => (
                                <div key={i} className="flex justify-between items-center p-4 rounded-xl bg-card border border-border/50 group hover:border-primary/20 transition-all">
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">{m.label}</p>
                                        <p className="text-xs font-medium text-muted-foreground">{m.detail}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className={cn("text-xl font-black", m.trend === 'up' ? 'text-emerald-500' : 'text-blue-500')}>{m.value}</p>
                                        <span className="text-[9px] font-bold uppercase tracking-widest opacity-40">Benchmark Met</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="col-span-12 lg:col-span-6 p-8 rounded-3xl border border-border bg-slate-900 shadow-xl overflow-hidden relative">
                    <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:20px_20px]" />
                    <div className="relative z-10 space-y-6">
                        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-100 flex items-center gap-2">
                            <ShieldAlert className="h-4 w-4 text-primary" /> Vendor Compliance & SLA Pulse
                        </h3>
                        
                        <div className="space-y-6">
                            {vendors.slice(0, 5).map((v) => (
                                <div key={v.id} className="space-y-2">
                                    <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
                                        <span className="text-slate-400">{v.name}</span>
                                        <span className={cn(v.sla < 95 ? "text-orange-500" : "text-emerald-500")}>SLA: {v.sla}%</span>
                                    </div>
                                    <div className="h-full w-full bg-slate-800 rounded-full overflow-hidden h-2">
                                        <motion.div 
                                            initial={{ width: 0 }}
                                            animate={{ width: `${v.sla}%` }}
                                            className={cn("h-full", v.sla < 95 ? "bg-orange-500" : "bg-emerald-500")}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="pt-8 flex gap-4">
                            <button onClick={() => onAIAction("SENTIMENT", "Scan Ecosystem Sentiment", "all", "Ecosystem")} className="flex-1 h-10 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-[10px] font-bold uppercase tracking-widest text-white transition-all">
                                Scan Sentiment
                            </button>
                            <button className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest hover:brightness-110 transition-all">
                                Export Report
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
