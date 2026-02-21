"use client"

import React, { useState, useEffect } from "react"
import {
    BrainCircuit, Activity, FlaskConical, Rocket, LineChart,
    ShieldCheck, Cpu, Zap, Network, ChevronRight,
    Database, Globe2, Fingerprint, Crosshair, ArrowUpRight
} from "lucide-react"
import { cn } from "@/lib/utils"
import Link from "next/link"

export default function Vision2028CommandCenter() {
    const [currentTime, setCurrentTime] = useState("")

    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date()
            setCurrentTime(now.toISOString().replace("T", " ").substring(0, 19) + " UTC")
        }, 1000)
        return () => clearInterval(interval)
    }, [])

    return (
        <div className="min-h-screen bg-[#030308] text-slate-50 overflow-hidden font-sans selection:bg-indigo-500/30">
            {/* Immersive Background Effects */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-900/10 blur-[150px] rounded-full" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-fuchsia-900/10 blur-[150px] rounded-full" />
                <div className="absolute top-[30%] left-[40%] w-[20%] h-[20%] bg-blue-900/10 blur-[120px] rounded-full" />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
                <div
                    className="absolute inset-0 opacity-10"
                    style={{
                        backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)',
                        backgroundSize: '32px 32px'
                    }}
                />
            </div>

            <div className="relative z-10 flex flex-col h-screen p-6">
                {/* Header Section */}
                <header className="flex items-center justify-between mb-8 pb-4 border-b border-white/5">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-fuchsia-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <BrainCircuit className="h-6 w-6 text-indigo-400" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60">
                                ORBITAL CORE
                            </h1>
                            <div className="flex items-center gap-2 mt-1">
                                <Badge variant="active">System Nominal</Badge>
                                <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Build 2028.4 / AI-Native OS</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-8">
                        <div className="flex gap-6 text-right">
                            <Metric label="Autonomy Level" value="L4 High" />
                            <Metric label="Decisions / Sec" value="14,204" highlight />
                            <Metric label="Trust Index" value="99.999%" />
                        </div>
                        <div className="h-10 w-px bg-white/10" />
                        <div className="text-right">
                            <div className="text-sm font-black font-mono text-indigo-400 tracking-tight">{currentTime || "INITIALIZING..."}</div>
                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Global Operations Sync</div>
                        </div>
                        <Link href="/">
                            <button className="h-10 w-10 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors">
                                <Rocket className="h-4 w-4 text-slate-400" />
                            </button>
                        </Link>
                    </div>
                </header>

                {/* Main 3-Pillar Layout */}
                <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-hidden">

                    {/* Pillar 1: Accelerated Drug Development */}
                    <PillarCard
                        title="R&D Acceleration"
                        subtitle="Clinical & Pre-Clinical AI Swarms"
                        icon={FlaskConical}
                        color="indigo"
                        metrics={[
                            { label: "Cycle Compresion", value: "-3.4 Yrs" },
                            { label: "Active Trials", value: "142" }
                        ]}
                    >
                        <SwarmStatus name="AlphaFold-Integrator" status="Synthesizing" detail="400k compounds simulated. 12 hits." />
                        <SwarmStatus name="Tox-Predictive-Engine" status="Active Focus" detail="Analyzing pathway blockages in Candidate B." />
                        <SwarmStatus name="Trial-Protocol-Gen" status="Pending Approval" detail="Phase III adaptive protocol drafted." requiresHuman />

                        <div className="mt-auto pt-6">
                            <div className="text-[10px] uppercase tracking-widest font-bold text-indigo-400 mb-3">Live R&D Feed</div>
                            <ActivityFeed items={[
                                "Identified novel binding site for target protein X-12.",
                                "Auto-resolved data drift in real-world evidence feed from EU clinics.",
                                "Generated baseline synthetic control arm for Oncology trials."
                            ]} />
                        </div>
                    </PillarCard>

                    {/* Pillar 2: Go-To-Market & Supply Chain */}
                    <PillarCard
                        title="Hyper-Scale GTM"
                        subtitle="Regulatory & Supply Chain Automation"
                        icon={Globe2}
                        color="fuchsia"
                        metrics={[
                            { label: "Launch Readiness", value: "98.4%" },
                            { label: "Supply Risk", value: "Low" }
                        ]}
                    >
                        <SwarmStatus name="Reg-Dossier-Compiler" status="Compiling" detail="Auto-translating to 14 languages. Approaching SLA." />
                        <SwarmStatus name="Supply-Chain-Oracle" status="Rerouting" detail="Anticipating port strike. Adjusting EU logistics." />

                        <div className="mt-auto pt-6">
                            <div className="text-[10px] uppercase tracking-widest font-bold text-fuchsia-400 mb-3">Live Launch Feed</div>
                            <ActivityFeed items={[
                                "Submitted FDA fast-track documentation automatically.",
                                "Predicted 14% demand surge in APAC; updated manufacturing schedules.",
                                "Verified cold-chain IoT telemetry across 1,200 active shipments."
                            ]} />
                        </div>
                    </PillarCard>

                    {/* Pillar 3: Commercial Operations */}
                    <PillarCard
                        title="Commercial Precision"
                        subtitle="Omnichannel & Sales Copilots"
                        icon={Crosshair}
                        color="emerald"
                        metrics={[
                            { label: "Engagement Uplift", value: "+42%" },
                            { label: "Next-Best-Actions", value: "2.1M" }
                        ]}
                    >
                        <SwarmStatus name="HCP-Hyper-Personalizer" status="Generating" detail="Creating 14,000 localized, compliant medical assets." />
                        <SwarmStatus name="Market-Access-Bot" status="Negotiating" detail="Modeling formulary placement scenarios with payers." />
                        <SwarmStatus name="Rep-Routing-AI" status="Optimizing" detail="Adjusting physical territory coverage in real-time." />

                        <div className="mt-auto pt-6">
                            <div className="text-[10px] uppercase tracking-widest font-bold text-emerald-400 mb-3">Live Field Feed</div>
                            <ActivityFeed items={[
                                "Pushed 400 bespoke inquiry responses to field medical teams.",
                                "Identified key opinion leader network shifts in cardiology.",
                                "Detected off-label promotional risk in draft copy; blocked deployment."
                            ]} />
                        </div>
                    </PillarCard>

                </div>

                {/* Bottom Bar: Platform Health */}
                <footer className="mt-6 h-12 border border-white/5 rounded-2xl bg-white/5 backdrop-blur-xl flex items-center justify-between px-6 shrink-0">
                    <div className="flex items-center gap-3">
                        <ShieldCheck className="h-4 w-4 text-emerald-400" />
                        <span className="text-xs font-bold text-slate-300">Continuous Governance Active. 0 compliance deviations in the last 72 hours.</span>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Neural Sync</div>
                            <div className="w-32 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                <div className="w-[94%] h-full bg-indigo-500 rounded-full animate-pulse" />
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Global Compute Cache</div>
                            <span className="text-xs font-mono font-bold text-slate-300">14.2 PB</span>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    )
}

function Badge({ children, variant = "default" }: { children: React.ReactNode, variant?: "default" | "active" | "human" }) {
    return (
        <div className={cn(
            "px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border border-white/10 shadow-sm",
            variant === "active" && "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]",
            variant === "human" && "bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.2)]",
            variant === "default" && "bg-white/5 text-slate-400"
        )}>
            {children}
        </div>
    )
}

function Metric({ label, value, highlight }: { label: string, value: string, highlight?: boolean }) {
    return (
        <div className="flex flex-col">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">{label}</span>
            <span className={cn(
                "text-sm font-black tracking-tight",
                highlight ? "text-indigo-400" : "text-slate-200"
            )}>{value}</span>
        </div>
    )
}

function PillarCard({ title, subtitle, icon: Icon, color, metrics, children }: any) {
    const colorMap: Record<string, string> = {
        indigo: "from-indigo-500/20 to-transparent border-indigo-500/20 text-indigo-400",
        fuchsia: "from-fuchsia-500/20 to-transparent border-fuchsia-500/20 text-fuchsia-400",
        emerald: "from-emerald-500/20 to-transparent border-emerald-500/20 text-emerald-400"
    }

    return (
        <div className="relative rounded-3xl border border-white/5 bg-white/[0.02] backdrop-blur-3xl overflow-hidden flex flex-col p-6 group">
            <div className={cn("absolute inset-x-0 top-0 h-32 bg-gradient-to-b opacity-20", colorMap[color])} />

            <header className="relative z-10 flex items-start justify-between mb-8">
                <div>
                    <h2 className="text-xl font-black tracking-tight text-white mb-1 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-white/50 transition-all">{title}</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{subtitle}</p>
                </div>
                <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center border bg-black/40 shadow-inner", colorMap[color])}>
                    <Icon className="h-5 w-5" />
                </div>
            </header>

            <div className="grid grid-cols-2 gap-4 mb-8">
                {metrics.map((m: any, i: number) => (
                    <div key={i} className="p-4 rounded-2xl bg-black/40 border border-white/5">
                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{m.label}</div>
                        <div className="text-lg font-black text-white">{m.value}</div>
                    </div>
                ))}
            </div>

            <div className="space-y-3 flex-1 flex flex-col">
                <div className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-2">Active Swarms</div>
                {children}
            </div>
        </div>
    )
}

function SwarmStatus({ name, status, detail, requiresHuman }: any) {
    return (
        <div className="p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-colors cursor-crosshair">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <Fingerprint className="h-3 w-3 text-slate-400" />
                    <span className="text-xs font-bold text-slate-200">{name}</span>
                </div>
                <Badge variant={requiresHuman ? "human" : "default"}>{requiresHuman ? "Human Verify Req." : status}</Badge>
            </div>
            <p className="text-[10px] font-medium text-slate-400 leading-relaxed">{detail}</p>
        </div>
    )
}

function ActivityFeed({ items }: { items: string[] }) {
    return (
        <div className="space-y-4">
            {items.map((item, i) => (
                <div key={i} className="flex gap-3 relative before:absolute before:left-1 before:top-4 before:bottom-[-16px] before:w-px before:bg-white/10 last:before:hidden">
                    <div className="h-2 w-2 rounded-full bg-white/20 mt-1.5 shrink-0" />
                    <p className="text-xs font-medium text-slate-300 leading-relaxed">{item}</p>
                </div>
            ))}
        </div>
    )
}
