"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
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

export default function HomePage() {
    const { role, isAdmin, isOperationsLead, isCDO, isLoading } = useAuth()
    const router = useRouter()
    const [mounted, setMounted] = useState(false)
    const [currentTime, setCurrentTime] = useState<Date | null>(null)

    useEffect(() => {
        if (!isLoading) {
            if (isAdmin) {
                router.push("/command-center")
            } else if (isOperationsLead) {
                router.push("/triage-hub")
            } else if (isCDO) {
                router.push("/CDO")
            }
        }
    }, [role, isAdmin, isOperationsLead, isCDO, isLoading, router])

    useEffect(() => {
        setMounted(true)
        setCurrentTime(new Date())
        const timer = setInterval(() => setCurrentTime(new Date()), 1000)
        return () => clearInterval(timer)
    }, [])

    if (!mounted || isLoading) {
        return (
            <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    // Only render for business_user (other roles redirect)
    if (isAdmin || isOperationsLead || isCDO) return null

    return (
        <div className="p-8 max-w-[1600px] mx-auto">
            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="space-y-10"
            >
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-[#006A9E] mb-2 px-1">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-500"></span>
                            </span>
                            Workspace Active
                        </div>
                        <h1 className="text-4xl font-heading font-black tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-4">
                            My Home <span className="text-slate-300 dark:text-slate-700 font-light">/</span> Dashboard
                        </h1>
                        <p className="text-slate-500 font-medium max-w-2xl">
                            Welcome back. Access your datasets, monitor your evidence generation, and manage your data contracts.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="glass px-4 py-2 rounded-xl flex items-center gap-3 border border-border/50">
                            <Clock className="h-4 w-4 text-[#006A9E]" />
                            <div className="flex flex-col">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60 leading-none">Local Time</span>
                                <span className="text-xs font-black tabular-nums">{currentTime?.toLocaleTimeString()}</span>
                            </div>
                        </div>
                        <Button className="rounded-xl shadow-lg shadow-primary/10 bg-[#006A9E] hover:bg-[#005a86] font-bold px-6">
                            Start New Request
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    {/* Activity Feed / Key Stats */}
                    <div className="xl:col-span-2 space-y-8">
                        {/* Quick Access Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {[
                                { label: "Active Jobs", value: "12", icon: Zap, color: "text-amber-500 bg-amber-500/10" },
                                { label: "Datasets", value: "156", icon: Database, color: "text-sky-500 bg-sky-500/10" },
                                { label: "Pending ACLs", value: "3", icon: ShieldCheck, color: "text-emerald-500 bg-emerald-500/10" },
                                { label: "ROI Saved", value: "$4.2M", icon: BarChart3, color: "text-indigo-500 bg-indigo-500/10" },
                            ].map((stat, i) => (
                                <motion.div key={i} variants={item} className="p-5 rounded-2xl glass border border-border/50 hover:shadow-xl hover:shadow-primary/5 transition-all">
                                    <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center mb-4 border border-border/50 shadow-sm", stat.color)}>
                                        <stat.icon className="h-5 w-5" />
                                    </div>
                                    <div className="text-2xl font-black tabular-nums">{stat.value}</div>
                                    <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 mt-1">{stat.label}</div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Resume Recent Projects */}
                        <motion.section variants={item} className="space-y-4">
                            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 flex items-center gap-2">
                                <History className="h-3 w-3" />
                                Recent Workflows
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <ProjectCard
                                    title="Oncology Evidence Gap"
                                    type="Evidence Analysis"
                                    description="Automated gap analysis for solid tumor therapies in EU5 markets."
                                    icon={Microscope}
                                    active
                                    tags={["R&D", "Priority"]}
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
                        </motion.section>
                    </div>

                    {/* Right Column: Information Pane */}
                    <div className="space-y-8">
                        {/* Governance Feed */}
                        <motion.section variants={item} className="glass rounded-3xl p-6 border border-border/50 flex flex-col h-full bg-white dark:bg-slate-950/20">
                            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 flex items-center gap-2 mb-6">
                                <ShieldCheck className="h-3 w-3" />
                                Compliance Status
                            </h2>
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs font-bold px-1">
                                        <span>Training Completion</span>
                                        <span className="text-[#006A9E]">100%</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-[#006A9E] w-[100%]" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs font-bold px-1">
                                        <span>Project Audits</span>
                                        <span className="text-emerald-500">Safe</span>
                                    </div>
                                    <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10 flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                            <ShieldCheck className="h-4 w-4" />
                                        </div>
                                        <p className="text-[11px] font-medium leading-tight text-slate-700 dark:text-slate-300">
                                            All active analysts sessions are within prescribed policy boundaries.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 pt-8 border-t border-border/40">
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 mb-4">Announcements</h3>
                                <div className="space-y-4">
                                    <div className="flex gap-3">
                                        <div className="h-6 w-6 rounded-md bg-sky-500/10 text-sky-600 flex items-center justify-center flex-shrink-0">
                                            <Zap className="h-3 w-3" />
                                        </div>
                                        <p className="text-[11px] font-medium text-slate-500 leading-normal">
                                            Snowflake v2.4 connector now supports automated PII masking.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </motion.section>
                    </div>
                </div>

                {/* Secondary Section */}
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
            </motion.div>
        </div>
    )
}

function ProjectCard({ title, type, description, icon: Icon, active, completed, tags }: any) {
    return (
        <div className={cn(
            "group relative p-4 rounded-xl glass border border-border/50 hover:border-[#006A9E]/30 transition-all cursor-pointer flex flex-col gap-3",
            active && "border-l-4 border-l-[#006A9E] shadow-lg shadow-[#006A9E]/5",
            completed && "opacity-80 grayscale-[0.5] hover:opacity-100 hover:grayscale-0"
        )}>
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
