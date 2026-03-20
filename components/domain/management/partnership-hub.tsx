"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
    Trophy,
    Network,
    BarChart3,
    Activity,
    Users
} from 'lucide-react';

import { VendorData } from './partnership/types';
import { VENDORS, FUNNEL_STAGES } from './partnership/mock-data';
import { PartnershipSummaryCards } from './partnership/components/partnership-summary-cards';
import { PartnershipLeaderboard } from './partnership/components/partnership-leaderboard';
import { PartnershipAdvisoryPanel } from './partnership/components/partnership-advisory-panel';
import { PartnershipFunnel } from './partnership/components/partnership-funnel';
import { PartnershipValueMetrics } from './partnership/components/partnership-value-metrics';
import { initiatePartnershipAction } from '@/lib/actions/partnership-actions';

export function PartnershipHub() {
    const [selectedTab, setSelectedTab] = useState("board");
    const [vendors, setVendors] = useState<VendorData[]>(VENDORS);
    const [selectedVendor, setSelectedVendor] = useState<VendorData>(VENDORS[0]);
    
    // Pipeline state
    const [pipelineVendorIds, setPipelineVendorIds] = useState<Set<string>>(
        new Set(['2', '3', '4', '7', '8', '9', '10', '11'])
    );

    // AI Action state
    const [isActing, setIsActing] = useState(false);
    const [actionType, setActionType] = useState<string>('');
    const [actionResult, setActionResult] = useState<any>(null);

    // Kanban selection
    const [selectedFunnelVendor, setSelectedFunnelVendor] = useState<VendorData | null>(null);

    const handleAIAction = async (type: "EVALUATE" | "REMEDIATE" | "OUTREACH" | "SENTIMENT", label: string, vId: string, vName: string) => {
        setIsActing(true);
        setActionType(label);
        try {
            const res = await initiatePartnershipAction(vId, vName, type);
            setActionResult(res);
            
            // Mock remediation update
            if (type === "REMEDIATE") {
                setVendors(prev => prev.map(v => 
                    v.id === vId ? { ...v, status: 'Optimal' as const, score: Math.min(100, v.score + 5) } : v
                ));
            }
        } catch (e) {
            setActionResult({ error: 'Failed to process AI task.' });
        } finally {
            setTimeout(() => {
                setIsActing(false);
                setActionResult(null);
            }, 3000);
        }
    };

    const addToPipeline = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setPipelineVendorIds(prev => {
            const next = new Set(prev);
            next.add(id);
            return next;
        });
    };

    const removeFromPipeline = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setPipelineVendorIds(prev => {
            const next = new Set(prev);
            next.delete(id);
            return next;
        });
        if (selectedFunnelVendor?.id === id) setSelectedFunnelVendor(null);
    };

    const atRiskCount = vendors.filter(v => v.status === 'At-Risk').length;

    return (
        <div className="space-y-8 pb-12 animate-in fade-in duration-700 tabular-nums overflow-hidden max-w-[1600px] mx-auto">
            {/* Header Layer */}
            <h2 className="text-4xl font-black tracking-tighter text-foreground flex items-center gap-4 mb-4">
                Data Partnership Hub
            </h2>

            {/* Executive Summary Layer */}
            <PartnershipSummaryCards 
                vendors={vendors} 
                pipelineCount={pipelineVendorIds.size} 
                atRiskCount={atRiskCount} 
            />

            <Tabs defaultValue="board" onValueChange={setSelectedTab} className="w-full">
                <div className="flex items-center justify-between border-b border-border/50 mb-8 overflow-x-auto no-scrollbar">
                    <TabsList variant="line" className="bg-transparent h-auto p-0 gap-8 justify-start">
                        {[
                            { value: "board", label: "Leaderboard", icon: Trophy },
                            { value: "funnel", label: "Pipeline Funnel", icon: Network },
                            { value: "value", label: "Value Metrics", icon: BarChart3 }
                        ].map((tab) => (
                            <TabsTrigger
                                key={tab.value}
                                value={tab.value}
                                className="relative flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-all hover:text-primary border-transparent data-[state=active]:border-primary data-[state=active]:text-primary bg-transparent data-[state=active]:bg-transparent shadow-none data-[state=active]:shadow-none outline-none focus-visible:ring-2 focus-visible:ring-primary/20 rounded-none h-12"
                            >
                                <tab.icon className="h-4 w-4" />
                                {tab.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    <div className="flex items-center gap-4">
                        <AnimatePresence>
                            {isActing && (
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="flex items-center gap-3 px-4 py-2 bg-slate-900 border border-slate-800 rounded-full shadow-lg h-9"
                                >
                                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                                        Agent <span className="text-slate-100">{actionType}</span> in progress...
                                    </span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                        <Badge variant="outline" className="h-8 border-primary/20 text-primary font-bold uppercase tracking-widest text-[9px] px-3 bg-primary/5">
                            LIVE SYNC ACTIVE
                        </Badge>
                    </div>
                </div>

                <TabsContent value="board" className="mt-0 focus-visible:outline-none">
                    <div className="grid grid-cols-12 gap-8 items-start">
                        <PartnershipLeaderboard 
                            vendors={vendors}
                            selectedVendor={selectedVendor}
                            pipelineVendorIds={pipelineVendorIds}
                            onSelect={setSelectedVendor}
                            onAddToPipeline={addToPipeline}
                        />

                        <PartnershipAdvisoryPanel 
                            selectedVendor={selectedVendor}
                            onAIAction={handleAIAction}
                        />
                    </div>
                </TabsContent>

                <TabsContent value="funnel" className="mt-0 focus-visible:outline-none">
                    <PartnershipFunnel 
                        vendors={vendors}
                        stages={FUNNEL_STAGES}
                        pipelineVendorIds={pipelineVendorIds}
                        selectedFunnelVendorId={selectedFunnelVendor?.id || null}
                        onSelectFunnelVendor={setSelectedFunnelVendor}
                        onRemoveFromPipeline={removeFromPipeline}
                        onAIAction={handleAIAction}
                    />
                </TabsContent>

                <TabsContent value="value" className="mt-0 focus-visible:outline-none">
                    <PartnershipValueMetrics 
                        vendors={vendors}
                        onAIAction={handleAIAction}
                    />
                </TabsContent>
            </Tabs>
        </div>
    );
}

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(' ');
}
