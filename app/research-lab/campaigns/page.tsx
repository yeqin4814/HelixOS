"use client"

import React, { useState } from "react"
import { 
    LayoutDashboard, 
    Layers, 
    Target, 
    TrendingUp, 
    ArrowUpRight, 
    ChevronRight, 
    Search, 
    ShieldCheck, 
    Zap, 
    Activity,
    Users,
    Globe,
    BarChart3,
    ArrowUp,
    ArrowDown,
    Map,
    Sparkles
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

const competitors = [
    {
        name: "Abraxa-V",
        company: "MedTech Global",
        phase: "Phase III",
        efficacy: 82,
        safety: 91,
        marketShare: "12%",
        trend: "up",
        status: "Active"
    },
    {
        name: "Zenith-01",
        company: "NovaBiotech",
        phase: "Phase IIb",
        efficacy: 78,
        safety: 85,
        marketShare: "4%",
        trend: "down",
        status: "Recruiting"
    },
    {
        name: "OmniGraft",
        company: "Synapse Labs",
        phase: "Marketed",
        efficacy: 85,
        safety: 88,
        marketShare: "28%",
        trend: "stable",
        status: "Approved"
    }
]

export default function CompetitiveHubPage() {
    const [activeTab, setActiveTab] = useState("landscape")

    return (
        <div className="flex flex-col min-h-screen bg-slate-950 text-slate-300 p-8 font-inter">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-500 text-[10px] font-black uppercase tracking-[0.2em]">
                        <TrendingUp className="w-3 h-3" />
                        Competitive Intelligence Hub
                    </div>
                    <h1 className="text-4xl font-black tracking-tight text-white leading-tight">
                        Landscape <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-rose-400">Mapper</span>
                    </h1>
                    <p className="text-slate-400 max-w-xl text-sm font-medium">
                        Real-time efficacy benchmarking and market strategy orchestration. 
                        Inform go/no-go decisions with validated competitive insights.
                    </p>
                </div>
                
                <div className="flex items-center gap-4">
                    <Button variant="outline" className="bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 font-bold uppercase tracking-widest text-[10px] px-6">
                        Export Report
                    </Button>
                    <Button className="bg-orange-500 hover:bg-orange-400 text-black font-black uppercase tracking-widest text-[10px] px-6 shadow-xl shadow-orange-500/20">
                        Add Competitor
                    </Button>
                </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                {[
                    { label: "Active Competitors", value: "32", detail: "+4 this month", icon: Users, color: "text-blue-500" },
                    { label: "Market TAM", value: "$4.2B", detail: "8.2% CAGR", icon: Globe, color: "text-indigo-500" },
                    { label: "Efficacy Gap", value: "+12%", detail: "Vs Industry Standard", icon: Target, color: "text-emerald-500" },
                    { label: "Strategy Fragility", value: "Low", detail: "Resilient Positioning", icon: ShieldCheck, color: "text-orange-500" }
                ].map((stat, i) => (
                    <Card key={i} className="bg-slate-900/40 border-slate-800 backdrop-blur-md">
                        <CardHeader className="pb-2">
                            <stat.icon className={`w-4 h-4 ${stat.color} mb-2`} />
                            <CardTitle className="text-[10px] uppercase text-slate-500 font-black tracking-widest">
                                {stat.label}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-black text-white tracking-tighter italic">
                                {stat.value}
                            </div>
                            <div className="text-[10px] text-slate-500 font-bold mt-1">
                                {stat.detail}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Main Content Areas */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Competitor List & Benchmarking */}
                <div className="lg:col-span-2 space-y-8">
                    <Card className="bg-slate-900/20 border-slate-800/50 backdrop-blur-xl">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="text-lg font-black text-white italic">Competitive Benchmarking</CardTitle>
                                <CardDescription className="text-xs uppercase tracking-widest font-bold text-slate-500">Outcome Comparison (ORR/PFS)</CardDescription>
                            </div>
                            <div className="flex bg-slate-950 p-1 rounded-xl border border-white/5">
                                <button className="px-4 py-1.5 text-[10px] font-black uppercase tracking-widest bg-slate-800 text-white rounded-lg">Trial Data</button>
                                <button className="px-4 py-1.5 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors">Pricing</button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-6">
                                {competitors.map((comp, idx) => (
                                    <div key={idx} className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all duration-300 group">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center gap-4">
                                                <div className="p-3 rounded-xl bg-slate-800 group-hover:bg-orange-500/10 group-hover:text-orange-500 transition-colors">
                                                    <Zap className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h3 className="text-base font-black text-white italic">{comp.name}</h3>
                                                    <p className="text-[10px] uppercase font-bold text-slate-500">{comp.company} • {comp.phase}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="flex items-center gap-1 text-xs font-black text-emerald-500">
                                                    {comp.trend === "up" ? <ArrowUp className="w-3 h-3" /> : comp.trend === "down" ? <ArrowDown className="w-3 h-3" /> : null}
                                                    {comp.marketShare}
                                                </div>
                                                <p className="text-[8px] uppercase font-bold text-slate-600 tracking-widest mt-1">Market Reach</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-8">
                                            <div className="space-y-2">
                                                <div className="flex justify-between text-[10px] font-black uppercase text-slate-500 italic">
                                                    <span>Efficacy Index</span>
                                                    <span>{comp.efficacy}%</span>
                                                </div>
                                                <Progress value={comp.efficacy} indicatorClassName="bg-gradient-to-r from-orange-500 to-rose-500" className="h-1 bg-slate-800" />
                                            </div>
                                            <div className="space-y-2">
                                                <div className="flex justify-between text-[10px] font-black uppercase text-slate-500 italic">
                                                    <span>Safety Score</span>
                                                    <span>{comp.safety}%</span>
                                                </div>
                                                <Progress value={comp.safety} indicatorClassName="bg-gradient-to-r from-blue-500 to-indigo-500" className="h-1 bg-slate-800" />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Strategic Insights & Orchestration */}
                <div className="space-y-8">
                    <Card className="bg-gradient-to-br from-orange-500/10 to-rose-500/10 border-orange-500/20 backdrop-blur-xl group">
                        <CardHeader>
                            <CardTitle className="text-sm font-black text-orange-500 uppercase tracking-widest flex items-center gap-2">
                                <Sparkles className="w-4 h-4" /> Strategic Foresight
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <h4 className="text-sm font-black text-white uppercase italic">Optimal Launch Window</h4>
                                <p className="text-xs text-slate-400 font-medium leading-relaxed">
                                    Competitor <span className="text-orange-400">Zenith-01</span> has delayed Phase IIb results. 
                                    Strategic opening in Q4 2026 for high-risk cohorts.
                                </p>
                            </div>
                            
                            <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/10 space-y-4">
                                <h5 className="text-[10px] font-black text-orange-500 uppercase tracking-widest">Recommended Actions</h5>
                                {[
                                    "Accelerate POC-II enrollment",
                                    "Pivot branding to Safety-First",
                                    "Engage specific EU Payer groups"
                                ].map((action, i) => (
                                    <div key={i} className="flex items-center gap-3 text-xs font-bold text-slate-200">
                                        <div className="w-1 h-1 rounded-full bg-orange-500" />
                                        {action}
                                    </div>
                                ))}
                            </div>

                            <Button className="w-full bg-white text-black hover:bg-slate-200 font-black uppercase text-[10px] tracking-widest py-6 group-hover:scale-105 transition-transform">
                                Open Strategy Map <Map className="ml-2 w-4 h-4" />
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="bg-slate-900/40 border-slate-800">
                        <CardHeader>
                            <CardTitle className="text-xs font-black text-slate-500 uppercase tracking-widest italic">Live RWE Streams</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {[
                                { title: "FDA Pre-Submission", alert: "Critical", time: "2h ago" },
                                { title: "Conference Abstract Out", alert: "Info", time: "5h ago" },
                                { title: "EMA Phase I Update", alert: "Monitor", time: "1d ago" }
                            ].map((stream, i) => (
                                <div key={i} className="flex items-center justify-between border-b border-white/5 pb-3">
                                    <div>
                                        <p className="text-[11px] font-black text-slate-200 truncate">{stream.title}</p>
                                        <p className="text-[8px] uppercase tracking-widest text-slate-600 mt-1 font-bold">{stream.time}</p>
                                    </div>
                                    <Badge variant="outline" className={cn(
                                        "text-[8px] uppercase tracking-tighter px-2",
                                        stream.alert === "Critical" ? "border-rose-500/50 text-rose-500 bg-rose-500/5" : "border-slate-700 text-slate-500"
                                    )}>
                                        {stream.alert}
                                    </Badge>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
