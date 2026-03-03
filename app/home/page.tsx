"use client"

import React from "react"
import { motion } from "framer-motion"
import {
    LayoutGrid,
    Database,
    Zap,
    Clock,
    ShieldCheck,
    ArrowRight,
    ExternalLink,
    Layers,
    Files,
    Activity,
    Users,
    ChevronRight,
    Star,
    CheckCircle2,
    Loader2,
    Settings,
    Search,
    Snowflake,
    BarChart3,
    Microscope,
    Home,
    Target,
    MessageSquare,
    History,
    BrainCircuit,
    Tag,
    Workflow
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { PageHeader } from "@/components/ui/page-header"
import { useAuth } from "@/components/auth-context"
import { MOCK_DATASETS } from "@/lib/marketplace-data"
import { MOCK_CONTRACTS } from "@/lib/contract-data"
import { useRouter } from "next/navigation"
import { SemanticModel } from "@/lib/domain/semantic-types"
import { useState, useEffect } from "react"

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
}

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
}

export default function BusinessHomePage() {
    const { user } = useAuth()
    const router = useRouter()
    const [certifiedModels, setCertifiedModels] = useState<SemanticModel[]>([])
    const [isLoadingModels, setIsLoadingModels] = useState(true)

    const myAssets = MOCK_DATASETS.slice(0, 4)
    const pendingContracts = MOCK_CONTRACTS.filter(c => c.status === "Draft" || c.status === "Breached").slice(0, 3)

    useEffect(() => {
        const fetchModels = async () => {
            try {
                const res = await fetch('/api/agents/semantic/models');
                const data = await res.json();
                if (data.models) {
                    setCertifiedModels(data.models.slice(0, 2)); // Show top 2 for the homepage preview
                }
            } catch (error) {
                console.error('Failed to fetch models for homepage:', error);
            } finally {
                setIsLoadingModels(false);
            }
        };
        fetchModels();
    }, []);

    return (
        <div className="flex flex-col gap-6 pt-4 w-full max-w-[1600px] mx-auto animate-in fade-in duration-700 tabular-nums">
            <PageHeader
                title="My Home Page"
                description="What would you like to accomplish today?"
                icon={Home}
            >
                <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#006A9E] bg-[#006A9E]/10 px-2 py-1 rounded-md border border-[#006A9E]/20">
                        {user?.name || "Global Product Lead"}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                        {user?.role === "admin" ? "Governance Oversight" : "Clinical Strategy Lead"}
                    </span>
                </div>
            </PageHeader>

            {/* Main Grid */}
            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 xl:grid-cols-3 gap-6"
            >
                {/* Left Column: Assets & Pipeline */}
                <div className="xl:col-span-1 flex flex-col gap-6">
                    {/* My Assets & Products */}
                    <motion.section variants={item} className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 flex items-center gap-2">
                                <Database className="h-3 w-3" />
                                My Assets & Products
                            </h2>
                            <Button variant="link" size="sm" className="text-[#006A9E] p-0 h-auto font-bold text-[10px] uppercase tracking-wider hover:no-underline">
                                View All →
                            </Button>
                        </div>

                        <div className="grid gap-3">
                            {myAssets.map((asset, i) => (
                                <div
                                    key={i}
                                    onClick={() => router.push(`/marketplace?asset=${asset.id}`)}
                                    className="group flex items-center justify-between p-4 rounded-xl glass border border-border/50 hover:border-[#006A9E]/30 transition-[border-color,background-color] duration-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#006A9E]/40"
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            router.push(`/marketplace?asset=${asset.id}`)
                                        }
                                    }}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                                            <Files className="h-4 w-4 text-[#006A9E]" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-foreground leading-none">{asset.title}</p>
                                            <p className="text-[10px] text-muted-foreground font-medium mt-1">{asset.domain}</p>
                                        </div>
                                    </div>
                                    <div className={cn(
                                        "px-2 py-0.5 rounded-full text-[9px] font-bold border",
                                        asset.status === "Active" ? "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" : "text-amber-500 bg-amber-500/10 border-amber-500/20"
                                    )}>
                                        {asset.status}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.section>

                    {/* Access Pipeline */}
                    <motion.section variants={item} className="space-y-4">
                        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 flex items-center gap-2">
                            <Clock className="h-3 w-3" />
                            Access Pipeline
                        </h2>
                        <div className="p-1 rounded-xl glass border border-border/50 overflow-hidden">
                            {pendingContracts.map((req, i) => (
                                <div key={i} className={cn("p-4 space-y-3", i !== 0 && "border-t border-border/30")}>
                                    <div className="flex items-center justify-between">
                                        <p className="text-xs font-bold text-foreground truncate max-w-[150px]">{req.title}</p>
                                        <p className={cn("text-[10px] font-bold uppercase tracking-wider", req.status === "Breached" ? "text-rose-500" : "text-amber-500")}>
                                            {req.status === "Draft" ? "Provisioning" : "Breached (SLA)"}
                                        </p>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${req.adherenceScore}%` }}
                                            transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                                            className={cn("h-full", req.status === "Breached" ? "bg-rose-500" : "bg-gradient-to-r from-[#006A9E] to-sky-400")}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.section>

                    {/* EASL Semantic Substrate */}
                    <motion.section variants={item} className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 flex items-center gap-2">
                                <BrainCircuit className="h-3 w-3" />
                                EASL Certified Substrate
                            </h2>
                            <Button
                                variant="link"
                                size="sm"
                                onClick={() => router.push('/command-center?tab=mission-control')}
                                className="text-indigo-600 p-0 h-auto font-bold text-[8px] uppercase tracking-wider hover:no-underline"
                            >
                                Audit Full Trace →
                            </Button>
                        </div>
                        <div className="grid gap-3">
                            {isLoadingModels ? (
                                <div className="flex items-center justify-center p-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                    <Loader2 className="h-4 w-4 text-indigo-500 animate-spin mr-2" />
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Syncing logic…</span>
                                </div>
                            ) : certifiedModels.length === 0 ? (
                                <div className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-center">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Pending Governance Certification</p>
                                </div>
                            ) : certifiedModels.map((model, i) => (
                                <div
                                    key={i}
                                    onClick={() => router.push('/command-center?tab=mission-control')}
                                    className="flex items-center gap-4 p-4 rounded-xl glass border border-border/50 hover:bg-slate-50 transition-colors group cursor-pointer"
                                >
                                    <div className={cn("p-2 rounded-lg", i === 0 ? "text-indigo-600 bg-indigo-50" : "text-emerald-600 bg-emerald-50")}>
                                        <History className="h-4 w-4" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-xs font-black text-slate-900 leading-none">{model.name}</h4>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{model.ontologyStandard}</span>
                                            {model.HDO_CURIE && <span className="text-[9px] font-black text-indigo-500/60 font-mono">{model.HDO_CURIE}</span>}
                                        </div>
                                    </div>
                                    <Workflow className="h-4 w-4 text-slate-300 group-hover:text-indigo-500" />
                                </div>
                            ))}
                        </div>
                    </motion.section>
                </div>

                {/* Middle Column: Projects Kanban */}
                <div className="xl:col-span-2 flex flex-col gap-8">
                    <motion.section variants={item} className="space-y-4 flex-1">
                        <div className="flex items-center justify-between">
                            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 flex items-center gap-2">
                                <Target className="h-3 w-3" />
                                My Projects
                            </h2>
                            <div className="flex gap-2">
                                <Button variant="outline" size="xs" className="h-7 text-[9px] font-bold uppercase">Filter</Button>
                                <Button variant="outline" size="xs" className="h-7 text-[9px] font-bold uppercase bg-[#006A9E] text-white border-0">+ New Project</Button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full min-h-[500px]">
                            {/* Started */}
                            <div className="flex flex-col gap-4">
                                <div className="flex items-center justify-between px-1">
                                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Started (2)</span>
                                    <div className="h-1 w-12 bg-slate-200 dark:bg-slate-800 rounded-full" />
                                </div>
                                <ProjectCard
                                    title="Biomarker Analysis"
                                    type="Study"
                                    description="Initial scan of Phase 2 oncology cohort for PD-1 markers."
                                    icon={Microscope}
                                    tags={["High Priority", "Clinical"]}
                                />
                                <ProjectCard
                                    title="Site Rescue Plan"
                                    type="Analytics"
                                    description="Identifying low-performing sites for immediate intervention."
                                    icon={Activity}
                                    tags={["Operational"]}
                                />
                            </div>

                            {/* In-Progress */}
                            <div className="flex flex-col gap-4">
                                <div className="flex items-center justify-between px-1">
                                    <span className="text-[11px] font-bold text-[#006A9E] uppercase tracking-wider">In-Progress (1)</span>
                                    <div className="h-1 w-12 bg-[#006A9E]/30 rounded-full" />
                                </div>
                                <ProjectCard
                                    title="Market Share Dashboard"
                                    type="Analytics"
                                    description="Live tracking of competitor inflow/outflow via claims data."
                                    icon={BarChart3}
                                    active
                                    tags={["Commercial"]}
                                />
                            </div>

                            {/* Completed */}
                            <div className="flex flex-col gap-4">
                                <div className="flex items-center justify-between px-1">
                                    <span className="text-[11px] font-bold text-emerald-500 uppercase tracking-wider">Completed (2)</span>
                                    <div className="h-1 w-12 bg-emerald-500/30 rounded-full" />
                                </div>
                                <ProjectCard
                                    title="Predictive Enrollment"
                                    type="AI Model"
                                    description="Random Forest model for predicting patient drop-out rates."
                                    icon={Zap}
                                    completed
                                    tags={["R&D", "ML"]}
                                />
                                <ProjectCard
                                    title="Region X Targeting"
                                    type="Analytics"
                                    description="HCP segmentations for Q1 launch preparation."
                                    icon={Users}
                                    completed
                                    tags={["Sales"]}
                                />
                            </div>
                        </div>
                    </motion.section>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Initiatives */}
                        <motion.section variants={item} className="space-y-4">
                            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 flex items-center gap-2">
                                <Star className="h-3 w-3" />
                                Governance Initiatives
                            </h2>
                            <div className="grid gap-3">
                                {[
                                    { title: "Quality Leap 2026", sub: "Focus: Data Accuracy, Standards", color: "text-[#006A9E] bg-[#006A9E]/5" },
                                    { title: "Privacy First", sub: "Focus: Compliance, GDPR, SOC2", color: "text-emerald-500 bg-emerald-500/5" },
                                    { title: "Interoperability Sprint", sub: "Focus: System & Cloud Integration", color: "text-indigo-500 bg-indigo-500/5" },
                                ].map((init, i) => (
                                    <div key={i} className="flex items-center gap-4 p-4 rounded-xl glass border border-border/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer group">
                                        <div className={cn("h-10 w-10 flex-shrink-0 rounded-lg flex items-center justify-center", init.color)}>
                                            <ShieldCheck className="h-5 w-5" />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="text-sm font-bold text-foreground group-hover:text-[#006A9E] transition-colors">{init.title}</h3>
                                            <p className="text-[11px] text-muted-foreground font-medium">{init.sub}</p>
                                        </div>
                                        <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-[#006A9E]" />
                                    </div>
                                ))}
                            </div>
                        </motion.section>

                        {/* Global Tools */}
                        <motion.section variants={item} className="space-y-4">
                            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 flex items-center gap-2">
                                <LayoutGrid className="h-3 w-3" />
                                Global Tools
                            </h2>
                            <div className="grid gap-4">
                                <ToolCard
                                    name="Snowflake"
                                    icon={Snowflake}
                                    description="Data Cloud Exploration"
                                    color="text-[#006A9E]"
                                />
                                <ToolCard
                                    name="Patient Journey Platform"
                                    icon={Activity}
                                    description="Real-time therapy line tracking"
                                    color="text-emerald-500"
                                />
                                <ToolCard
                                    name="Executive Dashboards"
                                    icon={BarChart3}
                                    description="Global KPI monitoring"
                                    color="text-indigo-500"
                                />
                            </div>
                        </motion.section>
                    </div>
                </div>
            </motion.div >
        </div >
    )
}

function ProjectCard({ title, type, description, icon: Icon, active, completed, tags }: any) {
    return (
        <div className={cn(
            "group relative p-4 rounded-xl glass border border-border/50 hover:border-[#006A9E]/30 transition-[border-color,box-shadow,transform] duration-200 cursor-pointer flex flex-col gap-3 outline-none focus-visible:ring-2 focus-visible:ring-[#006A9E]/40",
            active && "border-l-4 border-l-[#006A9E] shadow-lg shadow-[#006A9E]/5",
            completed && "opacity-80 grayscale-[0.5] hover:opacity-100 hover:grayscale-0"
        )}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    // Future: trigger navigation or details
                }
            }}
        >
            <div className="flex items-start justify-between">
                <div className={cn(
                    "h-8 w-8 rounded-lg flex items-center justify-center border transition-colors",
                    active ? "bg-[#006A9E] text-white border-[#006A9E]" : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-border"
                )}>
                    <Icon className="h-4 w-4" />
                </div>
                <div className="flex gap-1.5">
                    {tags?.map((t: string, i: number) => (
                        <span key={i} className="text-[8px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-400 border border-border/50">
                            {t}
                        </span>
                    ))}
                </div>
            </div>

            <div>
                <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-foreground group-hover:text-[#006A9E] transition-colors">{title}</h3>
                    {completed && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
                    {active && <div className="h-1.5 w-1.5 rounded-full bg-[#006A9E] animate-pulse" />}
                </div>
                <p className="text-[10px] text-muted-foreground/80 font-bold uppercase tracking-wider mt-0.5">{type}</p>
                <p className="text-[11px] text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                    {description}
                </p>
            </div>

            <div className="flex items-center justify-between pt-2 mt-auto">
                <div className="flex -space-x-2">
                    <div className="h-5 w-5 rounded-full border border-background bg-slate-200" />
                    <div className="h-5 w-5 rounded-full border border-background bg-slate-300" />
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-[#006A9E] transform group-hover:translate-x-1 transition-all" />
            </div>
        </div>
    )
}

function ToolCard({ name, icon: Icon, description, color }: any) {
    return (
        <div className="flex items-center gap-4 p-4 rounded-xl glass border border-border/50 hover:-translate-y-0.5 transition-all cursor-pointer group hover:shadow-lg hover:shadow-[#006A9E]/5 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-2 opacity-5 group-hover:opacity-10 transition-opacity">
                <Icon className="h-12 w-12" />
            </div>
            <div className={cn("h-10 w-10 flex-shrink-0 rounded-lg flex items-center justify-center bg-white dark:bg-slate-950 border border-border/50 shadow-sm transition-transform group-hover:scale-110", color)}>
                <Icon className="h-5 w-5" />
            </div>
            <div className="flex-1">
                <h3 className="text-sm font-bold text-foreground group-hover:text-[#006A9E] transition-colors">{name}</h3>
                <p className="text-[11px] text-muted-foreground font-medium">{description}</p>
            </div>
            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-[#006A9E]" />
        </div>
    )
}
