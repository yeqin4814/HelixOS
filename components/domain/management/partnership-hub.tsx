"use client"

import React, { useState } from 'react';
import {
    Users,
    Target,
    TrendingUp,
    ShieldAlert,
    ArrowUpRight,
    MessageSquare,
    BarChart3,
    CheckCircle2,
    AlertCircle,
    Sparkles,
    X,
    Loader2,
    Medal,
    BarChart,
    Rocket,
    Network,
    DollarSign,
    ShieldCheck,
    LineChart,
    GitBranch,
    Search,
    Plus,
    KanbanSquare,
    Bot,
    Maximize2,
    Trophy
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PartnershipRadar } from './partnership-radar';
import { initiatePartnershipAction } from '@/lib/actions/partnership-actions';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// --- Types & Data ---

type VendorClassification = "Vendor" | "Preferred Vendor" | "Premier Vendor" | "Emerging Partner" | "Strategic Partner";
type FunnelStage = "Define Needs" | "Strategy" | "Capability" | "Funding" | "Contract" | "Enablement";

interface VendorData {
    id: string;
    name: string;
    classification: VendorClassification;
    stage: FunnelStage;
    assets: number;
    sla: number;
    status: 'Optimal' | 'Growing' | 'At-Risk';
    score: number;
    productReadiness: number;
    partnershipReadiness: number;
    capabilities: string[];
    ecosystem: string[];
    valueGenerated: string;
    cost: string;
    sentiment: string;
    radar: { subject: string; A: number; fullMark: number }[];
}

const vendors: VendorData[] = [
    {
        id: '1',
        name: 'Flatiron Health',
        classification: 'Strategic Partner',
        stage: 'Enablement',
        assets: 14,
        sla: 98.4,
        status: 'Optimal',
        score: 98,
        productReadiness: 98,
        partnershipReadiness: 95,
        capabilities: ['oncology', 'ehr', 'mutation'],
        ecosystem: ['Datavant', 'Snowflake', 'OMOP'],
        valueGenerated: '$12.5M (Launch Tx)',
        cost: 'High',
        sentiment: 'High-fidelity longitudinal oncology records, excellent integration speed',
        radar: [
            { subject: 'Leadership', A: 95, fullMark: 100 },
            { subject: 'Business Match', A: 98, fullMark: 100 },
            { subject: 'Investment', A: 90, fullMark: 100 },
            { subject: 'Openness', A: 95, fullMark: 100 },
        ]
    },
    {
        id: '2',
        name: 'Optum',
        classification: 'Premier Vendor',
        stage: 'Contract',
        assets: 45,
        sla: 99.1,
        status: 'Optimal',
        score: 94,
        productReadiness: 95,
        partnershipReadiness: 85,
        capabilities: ['claims', 'global', 'pricing'],
        ecosystem: ['AWS-Health', 'LexisNexis'],
        valueGenerated: '$4.2M (Price Defense)',
        cost: 'Moderate',
        sentiment: 'Anonymized global claims mapped seamlessly to standard ontologies.',
        radar: [
            { subject: 'Leadership', A: 80, fullMark: 100 },
            { subject: 'Business Match', A: 95, fullMark: 100 },
            { subject: 'Investment', A: 75, fullMark: 100 },
            { subject: 'Openness', A: 85, fullMark: 100 },
        ]
    },
    {
        id: '3',
        name: 'Truveta',
        classification: 'Emerging Partner',
        stage: 'Capability',
        assets: 3,
        sla: 88.5,
        status: 'Growing',
        score: 85,
        productReadiness: 80,
        partnershipReadiness: 90,
        capabilities: ['clinical', 'trial', 'site'],
        ecosystem: ['Veeva', 'Medidata'],
        valueGenerated: 'PoC Active',
        cost: 'Moderate',
        sentiment: 'Innovative health system network. Eager to co-create but needs ops support.',
        radar: [
            { subject: 'Leadership', A: 85, fullMark: 100 },
            { subject: 'Business Match', A: 90, fullMark: 100 },
            { subject: 'Investment', A: 95, fullMark: 100 },
            { subject: 'Openness', A: 90, fullMark: 100 },
        ]
    },
    {
        id: '4',
        name: 'Symphony Health (ICON)',
        classification: 'Preferred Vendor',
        stage: 'Capability',
        assets: 8,
        sla: 96.8,
        status: 'Optimal',
        score: 80,
        productReadiness: 95,
        partnershipReadiness: 60,
        capabilities: ['specialty', 'apld', 'us'],
        ecosystem: ['Direct-Connect'],
        valueGenerated: 'Evaluating',
        cost: 'Low',
        sentiment: 'Transactional, standard MSA in place. Reliable but low proactive engagement.',
        radar: [
            { subject: 'Leadership', A: 45, fullMark: 100 },
            { subject: 'Business Match', A: 85, fullMark: 100 },
            { subject: 'Investment', A: 40, fullMark: 100 },
            { subject: 'Openness', A: 50, fullMark: 100 },
        ]
    },
    {
        id: '5',
        name: 'IQVIA',
        classification: 'Premier Vendor',
        stage: 'Enablement',
        assets: 120,
        sla: 99.9,
        status: 'Optimal',
        score: 96,
        productReadiness: 99,
        partnershipReadiness: 80,
        capabilities: ['prescriptions', 'claims', 'global'],
        ecosystem: ['Snowflake', 'AWS', 'GCP'],
        valueGenerated: '$28M (Market Share)',
        cost: 'High',
        sentiment: 'Industry standard data, robust delivery but rigid commercial models.',
        radar: [
            { subject: 'Leadership', A: 70, fullMark: 100 },
            { subject: 'Business Match', A: 100, fullMark: 100 },
            { subject: 'Investment', A: 60, fullMark: 100 },
            { subject: 'Openness', A: 75, fullMark: 100 },
        ]
    },
    {
        id: '6',
        name: 'Datavant',
        classification: 'Strategic Partner',
        stage: 'Enablement',
        assets: 2,
        sla: 99.5,
        status: 'Optimal',
        score: 97,
        productReadiness: 100,
        partnershipReadiness: 95,
        capabilities: ['tokenization', 'privacy', 'linkage'],
        ecosystem: ['Snowflake', 'AWS', 'Azure'],
        valueGenerated: '$18M (RWE Linkage)',
        cost: 'Moderate',
        sentiment: 'Critical infrastructure layer for privacy-preserving data matching.',
        radar: [
            { subject: 'Leadership', A: 95, fullMark: 100 },
            { subject: 'Business Match', A: 100, fullMark: 100 },
            { subject: 'Investment', A: 90, fullMark: 100 },
            { subject: 'Openness', A: 100, fullMark: 100 },
        ]
    },
    {
        id: '7',
        name: 'TriNetX',
        classification: 'Preferred Vendor',
        stage: 'Funding',
        assets: 5,
        sla: 97.2,
        status: 'Growing',
        score: 82,
        productReadiness: 85,
        partnershipReadiness: 70,
        capabilities: ['trial-design', 'ehr', 'feasibility'],
        ecosystem: ['Direct-Connect'],
        valueGenerated: '$2M',
        cost: 'High',
        sentiment: 'Strong trial feasibility workflow, pricing negotiations ongoing.',
        radar: [
            { subject: 'Leadership', A: 60, fullMark: 100 },
            { subject: 'Business Match', A: 90, fullMark: 100 },
            { subject: 'Investment', A: 55, fullMark: 100 },
            { subject: 'Openness', A: 65, fullMark: 100 },
        ]
    },
    {
        id: '8',
        name: 'Komodo Health',
        classification: 'Emerging Partner',
        stage: 'Strategy',
        assets: 1,
        sla: 95.0,
        status: 'At-Risk',
        score: 65,
        productReadiness: 70,
        partnershipReadiness: 85,
        capabilities: ['healthcare-map', 'apld', 'analytics'],
        ecosystem: ['Snowflake', 'Datavant'],
        valueGenerated: 'Evaluation',
        cost: 'High',
        sentiment: 'Powerful unified mapping but requires heavy onboarding support vs current stacks.',
        radar: [
            { subject: 'Leadership', A: 85, fullMark: 100 },
            { subject: 'Business Match', A: 70, fullMark: 100 },
            { subject: 'Investment', A: 80, fullMark: 100 },
            { subject: 'Openness', A: 85, fullMark: 100 },
        ]
    },
    {
        id: '9',
        name: 'Tempus',
        classification: 'Preferred Vendor',
        stage: 'Contract',
        assets: 4,
        sla: 98.0,
        status: 'Optimal',
        score: 88,
        productReadiness: 90,
        partnershipReadiness: 75,
        capabilities: ['genomics', 'oncology', 'multimodal'],
        ecosystem: ['AWS', 'Datavant'],
        valueGenerated: 'PoC Completed',
        cost: 'High',
        sentiment: 'Excellent genomics linkage. Legal reviewing IP clauses around derived models.',
        radar: [
            { subject: 'Leadership', A: 75, fullMark: 100 },
            { subject: 'Business Match', A: 95, fullMark: 100 },
            { subject: 'Investment', A: 70, fullMark: 100 },
            { subject: 'Openness', A: 60, fullMark: 100 },
        ]
    },
    {
        id: '10',
        name: 'Ovation.io',
        classification: 'Vendor',
        stage: 'Define Needs',
        assets: 0,
        sla: 0,
        status: 'Growing',
        score: 55,
        productReadiness: 60,
        partnershipReadiness: 80,
        capabilities: ['ibd', 'genomics', 'biobank'],
        ecosystem: ['AWS-Health'],
        valueGenerated: 'Pre-PoC',
        cost: 'Low',
        sentiment: 'Niche autoimmune genomics provider. Scoping initial cohort feasibility.',
        radar: [
            { subject: 'Leadership', A: 80, fullMark: 100 },
            { subject: 'Business Match', A: 50, fullMark: 100 },
            { subject: 'Investment', A: 85, fullMark: 100 },
            { subject: 'Openness', A: 90, fullMark: 100 },
        ]
    },
    {
        id: '11',
        name: 'Definitive Healthcare',
        classification: 'Vendor',
        stage: 'Strategy',
        assets: 2,
        sla: 94.5,
        status: 'Optimal',
        score: 60,
        productReadiness: 80,
        partnershipReadiness: 50,
        capabilities: ['hcp-affiliation', 'facility-data'],
        ecosystem: ['Salesforce', 'Snowflake'],
        valueGenerated: '$500k',
        cost: 'Low',
        sentiment: 'Basic facility lookup data. Transactional relationship via PO.',
        radar: [
            { subject: 'Leadership', A: 40, fullMark: 100 },
            { subject: 'Business Match', A: 70, fullMark: 100 },
            { subject: 'Investment', A: 30, fullMark: 100 },
            { subject: 'Openness', A: 40, fullMark: 100 },
        ]
    },
    {
        id: '12',
        name: 'EHR-Link Networks',
        classification: 'Preferred Vendor',
        stage: 'Capability',
        assets: 5,
        sla: 95.5,
        status: 'Optimal',
        score: 87,
        productReadiness: 92,
        partnershipReadiness: 88,
        capabilities: ['ehr', 'longitudinal', 'specialty'],
        ecosystem: ['HealthGorilla', 'Particle'],
        valueGenerated: '$1.5M',
        cost: 'Moderate',
        sentiment: 'Strong clinical connectivity, rapid data normalization pipelines.',
        radar: [
            { subject: 'Leadership', A: 85, fullMark: 100 },
            { subject: 'Business Match', A: 90, fullMark: 100 },
            { subject: 'Investment', A: 80, fullMark: 100 },
            { subject: 'Openness', A: 95, fullMark: 100 },
        ]
    }
];

const FUNNEL_STAGES: { stage: FunnelStage; desc: string }[] = [
    { stage: "Define Needs", desc: "Align on brand strategy & gaps" },
    { stage: "Strategy", desc: "Evaluate external providers" },
    { stage: "Capability", desc: "Assess tech & run PoCs" },
    { stage: "Funding", desc: "Budget & Gov Review" },
    { stage: "Contract", desc: "MSA/SOW Negotiation" },
    { stage: "Enablement", desc: "Onboarding & Impact" }
];

const CLASSIFICATION_COLORS: Record<VendorClassification, string> = {
    "Vendor": "bg-slate-500/10 text-slate-500 border-slate-500/20",
    "Preferred Vendor": "bg-blue-500/10 text-blue-500 border-blue-500/20",
    "Premier Vendor": "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
    "Emerging Partner": "bg-amber-500/10 text-amber-500 border-amber-500/20",
    "Strategic Partner": "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
};

// --- Main Component ---

export function PartnershipHub() {
    const [selectedVendor, setSelectedVendor] = useState(vendors[0]);

    // Default the pipeline to include some non-strategic vendors across different stages
    const [pipelineVendorIds, setPipelineVendorIds] = useState<Set<string>>(
        new Set(['2', '3', '4', '7', '8', '9', '10', '11'])
    );

    const [isActing, setIsActing] = useState(false);
    const [actionResult, setActionResult] = useState<any>(null);
    const [actionType, setActionType] = useState<string>('');

    // Kanban state
    const [selectedFunnelVendor, setSelectedFunnelVendor] = useState<VendorData | null>(null);
    const [isEvalModalOpen, setIsEvalModalOpen] = useState(false);
    const [evalModalVendor, setEvalModalVendor] = useState<VendorData | null>(null);

    const handleAIAction = async (type: "EVALUATE" | "REMEDIATE" | "OUTREACH" | "SENTIMENT", label: string, vId: string, vName: string) => {
        setIsActing(true);
        setActionType(label);
        try {
            const res = await initiatePartnershipAction(vId, vName, type);
            setActionResult(res);
        } catch (e) {
            setActionResult({ error: 'Failed to process AI task.' });
        } finally {
            setIsActing(false);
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

    return (
        <div className="space-y-8 pb-12 animate-in fade-in duration-500 tabular-nums">
            <div className="flex items-center justify-between mb-2">
                <div>
                    <h1 className="text-3xl font-black tracking-tight text-foreground">Data Partnership Hub</h1>
                    <p className="text-sm text-muted-foreground mt-1">Orchestrate and evaluate the enterprise data ecosystem.</p>
                </div>
            </div>

            {/* Executive Summary Cards */}
            <div className="grid grid-cols-4 gap-6">
                <div className="p-6 rounded-3xl border border-border bg-card shadow-sm group hover:border-primary/50 transition-colors">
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

                <div className="p-6 rounded-3xl border border-border bg-card shadow-sm group hover:border-orange-500/50 transition-colors">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="h-10 w-10 rounded-xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20 group-hover:scale-110 transition-transform">
                            <Target className="h-5 w-5 text-orange-500" />
                        </div>
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Assets Under License</h4>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-heading font-black tracking-tight">{vendors.reduce((acc, v) => acc + v.assets, 0)}</span>
                        <span className="text-[10px] font-bold text-muted-foreground">Active Usage</span>
                    </div>
                </div>

                <div className="p-6 rounded-3xl border border-border bg-card shadow-sm group hover:border-blue-500/50 transition-colors">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 group-hover:scale-110 transition-transform">
                            <KanbanSquare className="h-5 w-5 text-blue-500" />
                        </div>
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Active Pipeline</h4>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-heading font-black tracking-tight">{pipelineVendorIds.size}</span>
                        <span className="text-[10px] font-bold text-blue-500">In assessment</span>
                    </div>
                </div>

                <div className="p-6 rounded-3xl border border-border bg-card shadow-sm ring-2 ring-red-500/20 group">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="h-10 w-10 rounded-xl bg-red-500/10 flex items-center justify-center border border-red-500/20 group-hover:scale-110 transition-transform flex-shrink-0">
                            <ShieldAlert className="h-5 w-5 text-red-500" />
                        </div>
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">At-Risk Contracts</h4>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-heading font-black tracking-tight">{vendors.filter(v => v.status === 'At-Risk').length}</span>
                        <button className="text-[10px] font-bold text-red-500 underline hover:text-red-400 focus-visible:ring-1 focus-visible:ring-red-500 rounded outline-none transition-colors">Review Funnel</button>
                    </div>
                </div>
            </div>

            <Tabs defaultValue="board" className="w-full">
                <div className="flex items-center justify-between border-b border-border mb-8 overflow-x-auto no-scrollbar transition-all">
                    <TabsList variant="line" className="bg-transparent h-auto p-0 gap-1 justify-start">
                        <TabsTrigger
                            value="board"
                            className="relative flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-all hover:text-primary border-transparent data-[state=active]:border-primary data-[state=active]:text-primary bg-transparent data-[state=active]:bg-transparent shadow-none data-[state=active]:shadow-none outline-none focus-visible:ring-2 focus-visible:ring-primary/20 rounded-none"
                        >
                            <Trophy className="h-4 w-4" />
                            Leaderboard
                        </TabsTrigger>
                        <TabsTrigger
                            value="funnel"
                            className="relative flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-all hover:text-primary border-transparent data-[state=active]:border-primary data-[state=active]:text-primary bg-transparent data-[state=active]:bg-transparent shadow-none data-[state=active]:shadow-none outline-none focus-visible:ring-2 focus-visible:ring-primary/20 rounded-none"
                        >
                            <Network className="h-4 w-4" />
                            Pipeline Funnel
                        </TabsTrigger>
                        <TabsTrigger
                            value="value"
                            className="relative flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-all hover:text-primary border-transparent data-[state=active]:border-primary data-[state=active]:text-primary bg-transparent data-[state=active]:bg-transparent shadow-none data-[state=active]:shadow-none outline-none focus-visible:ring-2 focus-visible:ring-primary/20 rounded-none"
                        >
                            <BarChart3 className="h-4 w-4" />
                            Value Metrics
                        </TabsTrigger>
                    </TabsList>
                </div>

                {/* TAB 1: Performance Leaderboard */}
                <TabsContent value="board" className="mt-0">
                    <div className="grid grid-cols-12 gap-8 items-start">
                        {/* Left: Vendor Board */}
                        <div className="col-span-8 space-y-4">
                            <div className="flex items-center justify-between mb-2 px-2">
                                <div>
                                    <h3 className="text-sm font-bold uppercase tracking-widest text-foreground text-wrap-balance">Data Provider Leaderboard</h3>
                                    <p className="text-xs text-muted-foreground mt-1">Select an organization to view deep-dive Advisory insights.</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button className="px-3 py-1.5 rounded-lg border border-border bg-background text-[10px] font-bold uppercase tracking-widest hover:bg-accent transition-all flex items-center gap-1"><Search className="h-3 w-3" /> Search</button>
                                </div>
                            </div>

                            <div className="max-h-[600px] overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                                {vendors.map((vendor) => (
                                    <motion.div
                                        key={vendor.id}
                                        layoutId={vendor.id}
                                        onClick={() => setSelectedVendor(vendor)}
                                        className={`p-6 rounded-2xl border transition-[border-color,background-color,box-shadow] duration-300 cursor-pointer group outline-none focus-visible:ring-2 focus-visible:ring-primary ${selectedVendor.id === vendor.id ? 'border-primary bg-primary/5 shadow-md' : 'border-border bg-card hover:border-primary/30 hover:shadow-sm'}`}
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                setSelectedVendor(vendor);
                                            }
                                        }}
                                    >
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-4">
                                                <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center border border-border shrink-0">
                                                    <Network className={cn("h-6 w-6", vendor.classification === 'Strategic Partner' ? "text-emerald-500" : "text-muted-foreground")} />
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-bold tracking-tight text-foreground flex items-center gap-2 mb-1">
                                                        {vendor.name}
                                                        {vendor.classification === 'Strategic Partner' && <Sparkles className="h-3 w-3 text-emerald-500 inline" />}
                                                    </h4>
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-widest", CLASSIFICATION_COLORS[vendor.classification])}>
                                                            {vendor.classification}
                                                        </span>
                                                        <span className="text-[10px] text-muted-foreground">| {vendor.capabilities.join(", ")}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right flex flex-col items-end gap-2">
                                                <p className={`text-2xl font-black tracking-tighter leading-none ${vendor.score < 60 ? 'text-red-500' : 'text-foreground'}`}>{vendor.score}</p>

                                                {/* Add to Pipeline Button if eligible */}
                                                {vendor.classification !== 'Strategic Partner' && !pipelineVendorIds.has(vendor.id) && (
                                                    <button
                                                        onClick={(e) => addToPipeline(vendor.id, e)}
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

                        {/* Right: Focused Radar & Agentic Panel */}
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
                                            <button onClick={() => handleAIAction("OUTREACH", "Draft Co-Invest Proposal", selectedVendor.id, selectedVendor.name)} className="w-full h-8 rounded-lg bg-primary/20 text-primary hover:bg-primary/30 text-[10px] font-bold uppercase tracking-widest transition-colors border border-primary/20 text-left px-3 flex justify-between items-center">
                                                <span>Draft Co-Invest Proposal</span> <ArrowUpRight className="h-3 w-3" />
                                            </button>

                                            <div className="mt-4 pt-4 border-t border-slate-800 space-y-3">
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-2">Outreach & Engagement</span>
                                                <button
                                                    onClick={() => handleAIAction("OUTREACH", "Consolidate Outreach", selectedVendor.id, selectedVendor.name)}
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
                    </div>
                </TabsContent>



                {/* TAB 3: Pipeline Funnel (KANBAN) */}
                <TabsContent value="funnel" className="mt-0">
                    <div className="bg-card border border-border rounded-3xl p-8 shadow-sm flex flex-col min-h-[700px]">
                        <div className="mb-6 border-b border-border pb-6 flex items-center justify-between">
                            <div>
                                <h3 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-3 text-wrap-balance">
                                    <KanbanSquare className="h-7 w-7 text-primary" />
                                    Pipeline Funnel Kanban
                                </h3>
                                <p className="text-sm text-muted-foreground mt-2 max-w-2xl">Manage candidate providers progressing through the partnership lifecycle. Double-click any card for a deep evaluation.</p>
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Active Pipeline</span>
                                <span className="text-2xl font-black">{pipelineVendorIds.size} Orgs</span>
                            </div>
                        </div>

                        {/* KANBAN BOARD */}
                        <div className="flex gap-4 overflow-x-auto pb-6 flex-1 custom-scrollbar items-start">
                            {FUNNEL_STAGES.map((stageEntry, idx) => {
                                const stageVendors = vendors.filter(v => pipelineVendorIds.has(v.id) && v.stage === stageEntry.stage);

                                return (
                                    <div key={stageEntry.stage} className="flex-1 min-w-[300px] bg-muted/30 rounded-2xl p-4 border border-border flex flex-col max-h-[600px] overflow-hidden">

                                        {/* Swimlane Column Header */}
                                        <div className="mb-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-6 w-6 rounded-md bg-muted flex items-center justify-center text-[10px] font-black">{idx + 1}</div>
                                                    <h4 className="text-xs font-bold uppercase tracking-widest">{stageEntry.stage}</h4>
                                                </div>
                                                <span className="text-xs font-bold text-muted-foreground bg-border px-2 py-0.5 rounded-full">{stageVendors.length}</span>
                                            </div>
                                            <p className="text-[10px] text-muted-foreground line-clamp-2 leading-relaxed">{stageEntry.desc.replace('...', '…')}</p>
                                        </div>

                                        {/* Vertical List of Vendor Cards in this Stage */}
                                        <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-1">
                                            {stageVendors.map(v => (
                                                <div
                                                    key={v.id}
                                                    className={cn(
                                                        "bg-card border rounded-xl p-4 cursor-pointer transition-[border-color,box-shadow,transform] duration-200 group relative outline-none focus-visible:ring-2 focus-visible:ring-primary",
                                                        selectedFunnelVendor?.id === v.id ? "border-primary shadow-md ring-1 ring-primary/20 scale-[1.02]" : "border-border hover:border-primary/40 hover:shadow-sm"
                                                    )}
                                                    role="button"
                                                    tabIndex={0}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter' || e.key === ' ') {
                                                            e.preventDefault();
                                                            setSelectedFunnelVendor(v === selectedFunnelVendor ? null : v);
                                                        }
                                                    }}
                                                    onClick={() => setSelectedFunnelVendor(v === selectedFunnelVendor ? null : v)}
                                                    onDoubleClick={() => {
                                                        setEvalModalVendor(v);
                                                        setIsEvalModalOpen(true);
                                                    }}
                                                >
                                                    <button
                                                        onClick={(e) => removeFromPipeline(v.id, e)}
                                                        className="absolute top-2 right-2 p-1 text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity outline-none focus-visible:opacity-100"
                                                        aria-label={`Remove ${v.name} from pipeline`}
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>

                                                    <h5 className="font-bold text-sm tracking-tight mb-2 pr-6 flex items-center justify-between">
                                                        {v.name}
                                                        <Maximize2 className="h-3 w-3 text-muted-foreground/30 group-hover:text-primary/50 transition-colors" />
                                                    </h5>

                                                    <div className="flex items-center gap-2 mb-3">
                                                        <span className={cn("text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-widest leading-none border", CLASSIFICATION_COLORS[v.classification])}>
                                                            {v.classification.split(' ')[0]} {/* Abbreviate just the first word for Kanban */}
                                                        </span>
                                                        <span className="text-[9px] text-muted-foreground font-semibold">{v.score} pts</span>
                                                    </div>

                                                    {/* Inline expanded evaluation metrics & strategies */}
                                                    {selectedFunnelVendor?.id === v.id && (
                                                        <div className="mt-4 pt-4 border-t border-border animate-in slide-in-from-top-2 duration-300">
                                                            {/* Mini Evaluation Summary */}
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
                                                                        <span className="text-emerald-500">{v.partnershipReadiness}%</span>
                                                                    </div>
                                                                    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                                                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${v.partnershipReadiness}%` }} />
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Action Strategies based on Stage */}
                                                            <div className="space-y-2">
                                                                <span className="text-[9px] font-bold uppercase tracking-widest text-primary flex items-center gap-1 mb-2"><Sparkles className="h-3 w-3" /> Agentic Engagement</span>

                                                                {v.stage === "Define Needs" && (
                                                                    <button onClick={(e) => { e.stopPropagation(); handleAIAction("EVALUATE", "Generate Gap Alignment Report", v.id, v.name) }} className="w-full text-[9px] font-bold uppercase tracking-widest p-2 bg-muted/50 hover:bg-primary/10 border border-border hover:border-primary/30 rounded-lg text-left transition-colors">Generate Gap Alignment</button>
                                                                )}
                                                                {v.stage === "Strategy" && (
                                                                    <button onClick={(e) => { e.stopPropagation(); handleAIAction("EVALUATE", "Score Capability Matrix", v.id, v.name) }} className="w-full text-[9px] font-bold uppercase tracking-widest p-2 bg-muted/50 hover:bg-primary/10 border border-border hover:border-primary/30 rounded-lg text-left transition-colors">Score Capability Matrix</button>
                                                                )}
                                                                {v.stage === "Capability" && (
                                                                    <button onClick={(e) => { e.stopPropagation(); handleAIAction("OUTREACH", "Draft PoC Design Protocol", v.id, v.name) }} className="w-full text-[9px] font-bold uppercase tracking-widest p-2 bg-muted/50 hover:bg-emerald-500/10 border border-border hover:border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-lg text-left transition-colors">Draft PoC Protocol</button>
                                                                )}
                                                                {v.stage === "Funding" && (
                                                                    <button onClick={(e) => { e.stopPropagation(); handleAIAction("EVALUATE", "Trigger Governance Audit", v.id, v.name) }} className="w-full text-[9px] font-bold uppercase tracking-widest p-2 bg-muted/50 hover:bg-amber-500/10 border border-border hover:border-amber-500/30 text-amber-600 dark:text-amber-400 rounded-lg text-left transition-colors">Trigger Gov Audit</button>
                                                                )}
                                                                {v.stage === "Contract" && (
                                                                    <button onClick={(e) => { e.stopPropagation(); handleAIAction("OUTREACH", "Generate Auto-SOW", v.id, v.name) }} className="w-full text-[9px] font-bold uppercase tracking-widest p-2 bg-muted/50 hover:bg-blue-500/10 border border-border hover:border-blue-500/30 text-blue-600 dark:text-blue-400 rounded-lg text-left transition-colors">Generate Auto-SOW</button>
                                                                )}
                                                                {v.stage === "Enablement" && (
                                                                    <button onClick={(e) => { e.stopPropagation(); handleAIAction("SENTIMENT", "Launch Sentiment Survey", v.id, v.name) }} className="w-full text-[9px] font-bold uppercase tracking-widest p-2 bg-muted/50 hover:bg-indigo-500/10 border border-border hover:border-indigo-500/30 text-indigo-600 dark:text-indigo-400 rounded-lg text-left transition-colors">Launch Sentiment Survey</button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                            {stageVendors.length === 0 && (
                                                <div className="h-24 rounded-xl border-2 border-dashed border-border flex items-center justify-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">
                                                    Empty Stage
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </TabsContent>

                {/* TAB 4: Value Metrics */}
                <TabsContent value="value" className="mt-0">
                    <div className="bg-card border border-border rounded-3xl p-8 shadow-sm">
                        <div className="mb-8 border-b border-border pb-6 flex items-center justify-between">
                            <div>
                                <h3 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-3">
                                    <BarChart className="h-7 w-7 text-primary" />
                                    Commercial Value Measurement
                                </h3>
                                <p className="text-sm text-muted-foreground mt-2 max-w-2xl text-wrap-balance">Transforming external data from a tactical tool into a strategic commercial weapon by systematically closing evidence gaps.</p>
                            </div>
                            <button className="px-4 py-2 bg-primary/10 text-primary border border-primary/20 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-primary hover:text-white transition-colors">
                                Download ROI Report
                            </button>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="bg-background border border-border rounded-2xl p-5 hover:border-primary/30 transition-colors">
                                <div className="h-8 w-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center mb-4">
                                    <Rocket className="h-4 w-4" />
                                </div>
                                <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Launch Acceleration</div>
                                <div className="text-xl font-black mb-1">3.2 Months</div>
                                <div className="text-[10px] text-blue-500 font-semibold text-muted-foreground">Faster to peak market share</div>
                            </div>

                            <div className="bg-background border border-border rounded-2xl p-5 hover:border-primary/30 transition-colors">
                                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
                                    <ShieldCheck className="h-4 w-4" />
                                </div>
                                <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Net Price Defense</div>
                                <div className="text-xl font-black mb-1">14% Defense</div>
                                <div className="text-[10px] text-emerald-500 font-semibold text-muted-foreground">GTN erosion prevented</div>
                            </div>

                            <div className="bg-background border border-border rounded-2xl p-5 hover:border-primary/30 transition-colors">
                                <div className="h-8 w-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4">
                                    <Medal className="h-4 w-4" />
                                </div>
                                <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Formulary Win Rate</div>
                                <div className="text-xl font-black mb-1">82% favorable</div>
                                <div className="text-[10px] text-amber-500 font-semibold text-muted-foreground">To unrestricted access</div>
                            </div>

                            <div className="bg-background border border-border rounded-2xl p-5 hover:border-primary/30 transition-colors">
                                <div className="h-8 w-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-4">
                                    <DollarSign className="h-4 w-4" />
                                </div>
                                <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Brand Rev Protection</div>
                                <div className="text-xl font-black mb-1">$45.2M Inc.</div>
                                <div className="text-[10px] text-indigo-500 font-semibold text-muted-foreground">Data-driven interventions</div>
                            </div>
                        </div>

                        <div className="mt-8 p-6 bg-muted/30 rounded-2xl border border-border">
                            <h4 className="text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2"><LineChart className="h-4 w-4 text-primary" /> Vendor Contribution: {selectedVendor.name}</h4>
                            <p className="text-sm leading-relaxed text-muted-foreground mb-4">
                                Based on current usage within the commercial data ecosystem, {selectedVendor.name} directly influences <strong className="text-foreground">22%</strong> of the overall Launch Acceleration impact, primarily due to their {selectedVendor.capabilities.join(", ")} capabilities mapping directly to the RWE baseline.
                            </p>
                            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-primary rounded-full transition-all" style={{ width: '22%' }} />
                            </div>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>

            {/* Evaluation Framework Modal (Consistent with Marketplace Concierge) */}
            <AnimatePresence>
                {isEvalModalOpen && evalModalVendor && (
                    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-zinc-900/70 backdrop-blur-xl overscroll-behavior-contain">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-card w-full max-w-5xl h-[85vh] rounded-3xl border border-border shadow-2xl overflow-hidden flex flex-col relative"
                        >
                            {/* Modal Header */}
                            <div className="p-6 border-b border-border flex items-center justify-between bg-muted/20">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                        <ShieldCheck className="h-6 w-6 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                                            {evalModalVendor.name} - Evaluation Framework
                                            <span className={cn("text-[10px] uppercase font-black px-2 py-0.5 rounded-full border", CLASSIFICATION_COLORS[evalModalVendor.classification])}>
                                                {evalModalVendor.classification}
                                            </span>
                                        </h3>
                                        <p className="text-xs text-muted-foreground mt-0.5">Comprehensive audit across Table Stakes, Product Capability, and Strategic Alignment</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsEvalModalOpen(false)}
                                    className="h-10 w-10 rounded-full border border-border bg-background flex items-center justify-center hover:bg-muted transition-colors shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
                                    aria-label="Close evaluation modal"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                                <div className="grid grid-cols-12 gap-8">
                                    {/* Left: Scorecards */}
                                    <div className="col-span-8 space-y-6">
                                        <div className="grid grid-cols-3 gap-6">
                                            {/* Table Stakes */}
                                            <div className="p-6 rounded-2xl border border-border bg-muted/5 space-y-4">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Table Stakes</span>
                                                </div>
                                                <div className="space-y-3">
                                                    {["Data Accuracy", "SLA Adherence", "Auditability", "Compliance"].map(label => (
                                                        <div key={label} className="flex items-center justify-between text-[11px] font-medium">
                                                            <span className="text-muted-foreground">{label}</span>
                                                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Technical Readiness */}
                                            <div className="p-6 rounded-2xl border border-blue-500/10 bg-blue-500/5 space-y-4">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Rocket className="h-4 w-4 text-blue-500" />
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-blue-500">Capability</span>
                                                </div>
                                                <div className="space-y-2">
                                                    <div className="flex justify-between text-xs font-black">
                                                        <span>Product</span>
                                                        <span>{evalModalVendor.productReadiness}%</span>
                                                    </div>
                                                    <div className="h-1.5 w-full bg-blue-500/10 rounded-full overflow-hidden">
                                                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${evalModalVendor.productReadiness}%` }} />
                                                    </div>
                                                    <p className="text-[9px] text-blue-500/60 font-semibold leading-tight mt-1 pt-1 border-t border-blue-500/10">Full interoperability with clinical ontology layers.</p>
                                                </div>
                                            </div>

                                            {/* Strategic Alignment */}
                                            <div className="p-6 rounded-2xl border border-emerald-500/10 bg-emerald-500/5 space-y-4">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Users className="h-4 w-4 text-emerald-500" />
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">Readiness</span>
                                                </div>
                                                <div className="space-y-2">
                                                    <div className="flex justify-between text-xs font-black">
                                                        <span>Partnership</span>
                                                        <span>{evalModalVendor.partnershipReadiness}%</span>
                                                    </div>
                                                    <div className="h-1.5 w-full bg-emerald-500/10 rounded-full overflow-hidden">
                                                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${evalModalVendor.partnershipReadiness}%` }} />
                                                    </div>
                                                    <p className="text-[9px] text-emerald-500/60 font-semibold leading-tight mt-1 pt-1 border-t border-emerald-500/10">High co-investment appetite and roadmap alignment.</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Advisory Section */}
                                        <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 text-slate-100 shadow-xl overflow-hidden relative">
                                            <div className="absolute top-0 right-0 p-8 opacity-5">
                                                <Sparkles className="h-40 w-40" />
                                            </div>
                                            <div className="relative z-10 space-y-6">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
                                                            <Bot className="h-5 w-5 text-primary" />
                                                        </div>
                                                        <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400">Agentic Advisory Handoff</h4>
                                                    </div>
                                                    <span className="text-[10px] font-black text-slate-500 bg-slate-800/50 px-2 py-1 rounded">V_INSIGHT_4.2</span>
                                                </div>
                                                <p className="text-base text-slate-300 leading-relaxed font-medium italic">
                                                    "{evalModalVendor.sentiment}"
                                                </p>
                                                <div className="pt-4 border-t border-slate-800 grid grid-cols-2 gap-4">
                                                    <button onClick={() => { handleAIAction("OUTREACH", "Draft Strategic Memo", evalModalVendor.id, evalModalVendor.name); setIsEvalModalOpen(false); }} className="px-4 h-10 rounded-xl bg-primary text-primary-foreground text-xs font-bold uppercase tracking-widest hover:bg-primary/90 transition-all flex items-center justify-center gap-2 group">
                                                        Draft Strategic Memo <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                                    </button>
                                                    <button onClick={() => { handleAIAction("SENTIMENT", "Run Alignment Survey", evalModalVendor.id, evalModalVendor.name); setIsEvalModalOpen(false); }} className="px-4 h-10 rounded-xl border border-slate-700 bg-slate-800 text-slate-100 text-xs font-bold uppercase tracking-widest hover:bg-slate-700 transition-all flex items-center justify-center gap-2">
                                                        Run Alignment Survey <GitBranch className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right: Radar Chart */}
                                    <div className="col-span-4 flex flex-col items-center justify-center bg-muted/10 rounded-3xl border border-border p-6 shadow-inner">
                                        <PartnershipRadar data={evalModalVendor.radar} vendorName={evalModalVendor.name} />
                                        <div className="mt-8 w-full space-y-4">
                                            <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border pb-2">Capability Matrix Keys</div>
                                            <div className="grid grid-cols-2 gap-y-2 text-[10px]">
                                                <div className="flex items-center gap-2"><div className="h-1.5 w-1.5 rounded-full bg-primary" /> Leadership</div>
                                                <div className="flex items-center gap-2"><div className="h-1.5 w-1.5 rounded-full bg-primary/60" /> Business Match</div>
                                                <div className="flex items-center gap-2"><div className="h-1.5 w-1.5 rounded-full bg-primary/40" /> Investment</div>
                                                <div className="flex items-center gap-2"><div className="h-1.5 w-1.5 rounded-full bg-primary/20" /> Openness</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* AI Action Modal */}
            <AnimatePresence>
                {(isActing || actionResult) && (
                    <div className="fixed inset-0 z-[10100] flex items-center justify-center p-4 bg-zinc-900/70 backdrop-blur-md">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-card w-full max-w-2xl rounded-2xl border border-border shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
                        >
                            <div className="p-4 border-b border-border flex items-center justify-between bg-muted/30">
                                <div className="flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-primary" />
                                    <h3 className="font-bold text-sm tracking-wide text-foreground">{actionType}</h3>
                                </div>
                                {!isActing && (
                                    <button onClick={() => setActionResult(null)} className="p-1 rounded-md hover:bg-muted text-muted-foreground transition-colors">
                                        <X className="w-5 h-5" />
                                    </button>
                                )}
                            </div>

                            <div className="p-6 overflow-y-auto flex-1 bg-muted/30">
                                {isActing ? (
                                    <div className="flex flex-col items-center justify-center py-12 space-y-4">
                                        <div className="relative">
                                            <Loader2 className="w-10 h-10 text-primary animate-spin" />
                                            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
                                        </div>
                                        <p className="text-sm font-medium text-muted-foreground animate-pulse">
                                            Orchestrating agentic task for {actionResult?.vendorName || "selected vendor"}...
                                        </p>
                                    </div>
                                ) : actionResult?.error ? (
                                    <div className="flex flex-col items-center justify-center py-8 text-red-500">
                                        <AlertCircle className="w-10 h-10 mb-4" />
                                        <p className="font-medium text-sm">{actionResult.error}</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        <div className="prose prose-sm dark:prose-invert max-w-none text-foreground whitespace-pre-wrap leading-relaxed">
                                            {actionResult?.message || "Task completed successfully."}
                                        </div>
                                        {actionResult?.state && (
                                            <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 text-xs overflow-x-auto shadow-inner">
                                                <div className="text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-widest">Execution Trace & State</div>
                                                <pre className="text-emerald-400/90 font-mono mt-2">{JSON.stringify(actionResult.state, null, 2)}</pre>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {!isActing && (
                                <div className="p-4 border-t border-border flex justify-end bg-muted/30">
                                    <button
                                        onClick={() => setActionResult(null)}
                                        className="h-9 px-6 rounded-lg bg-primary text-primary-foreground text-[11px] font-bold uppercase tracking-widest hover:bg-primary/90 transition-all font-heading shadow-md shadow-primary/20"
                                    >
                                        Acknowledge
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
