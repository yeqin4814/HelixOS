"use client"

import React from "react"
import { 
    TrendingUp, 
    Globe, 
    Swords, 
    ShieldAlert, 
    Activity, 
    Search,
    ChevronRight,
    ArrowUpRight,
    ArrowDownRight,
    Zap,
    Target,
    BarChart3
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useExecutiveReaction, ExecutiveSentiment } from "@/lib/hooks/use-executive-reaction"

// --- EXECUTIVE LEFT SIDEBAR: MARKET & GEOPOLITICAL ---

export function ExecutiveLeftSidebar() {
    return (
        <div className="flex flex-col gap-10 p-10">
            {/* Market Pulse Section */}
            <section className="animate-in fade-in slide-in-from-left duration-700 delay-100">
                <div className="flex items-center justify-between mb-6 group cursor-default">
                    <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-amber-500/90 group-hover:text-amber-400 transition-colors">Market Pulse</h3>
                    <TrendingUp className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
                </div>
                
                <div className="space-y-4">
                    <MarketTicker symbol="HLX" price="142.82" change="+3.2%" isUp={true} label="Helix Core" />
                    <MarketTicker symbol="PFI" price="42.11" change="-1.2%" isUp={false} label="Pfizer" />
                    <MarketTicker symbol="NVS" price="98.45" change="+0.8%" isUp={true} label="Novartis" />
                </div>
            </section>

            {/* Geopolitical Risk Grid */}
            <section className="animate-in fade-in slide-in-from-left duration-700 delay-200">
                <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-500/80 mb-6">Geopolitical Stability</h3>
                <div className="grid grid-cols-2 gap-4">
                    <RiskMetric label="European Union" score={12} status="Stable" />
                    <RiskMetric label="APAC Region" score={48} status="Volatile" />
                    <RiskMetric label="Middle East" score={72} status="High Risk" />
                    <RiskMetric label="Americas" score={15} status="Stable" />
                </div>
            </section>

            {/* Strategic Intelligence Feed */}
            <section className="animate-in fade-in slide-in-from-left duration-700 delay-300">
                <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-500/80 mb-6">Internal Intelligence</h3>
                <div className="space-y-6">
                    <IntelItem 
                        title="Acquisition Target Identified" 
                        desc="Neural-Link Biotech (Germany) matches portfolio gap." 
                        time="2h ago"
                        type="M&A"
                    />
                    <IntelItem 
                        title="Phase III Delay Risk" 
                        desc="Regulatory bottleneck in APAC clinical sites." 
                        time="5h ago"
                        type="Risk"
                    />
                </div>
            </section>
        </div>
    )
}

// --- EXECUTIVE RIGHT SIDEBAR: WAR GAMING & RIVALRY ---

export function ExecutiveRightSidebar() {
    return (
        <div className="flex flex-col h-full bg-[#050A14]/40 border-l border-white/5 backdrop-blur-3xl shadow-2xl">
            <div className="p-10 border-b border-white/5 flex items-center justify-between bg-amber-500/[0.03]">
                <div>
                    <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-amber-500">Competitive War Gaming</h3>
                    <p className="text-[9px] text-slate-500 mt-1.5 uppercase tracking-widest font-medium italic">Active Simulation: Project Overlord</p>
                </div>
                <Swords className="h-5 w-5 text-amber-500" />
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-10 no-scrollbar">
                {/* Rivalry Agents */}
                <section>
                    <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-500/80 mb-8 flex items-center gap-2">
                        <Activity className="h-3.5 w-3.5" /> Simulation Fleet v9.2
                    </h4>
                    
                    <div className="space-y-6">
                        <AgentSimulationCard 
                            name="Agent P-Alpha" 
                            target="Pfizer" 
                            strategy="Aggressive Expansion"
                            confidence={88}
                            status="Simulating Q3 Response"
                        />
                        <AgentSimulationCard 
                            name="Agent N-Beta" 
                            target="Novartis" 
                            strategy="R&D Defensive"
                            confidence={92}
                            status="Monitoring Patent Filings"
                        />
                        <AgentSimulationCard 
                            name="Agent L-Gamma" 
                            target="Eli Lilly" 
                            strategy="Pricing Counter-Attack"
                            confidence={74}
                            status="Analyzing Market Sentiment"
                        />
                    </div>
                </section>

                {/* Scenario Analysis */}
                <section className="p-6 rounded-3xl bg-amber-500/[0.03] border border-amber-500/10 shadow-[0_0_50px_rgba(245,158,11,0.05)] animate-in slide-in-from-bottom duration-700">
                    <div className="flex items-center gap-2 mb-4">
                        <ShieldAlert className="h-3.5 w-3.5 text-amber-500" />
                        <h4 className="text-[12px] font-black text-white uppercase tracking-wider">Scenario Alpha-9</h4>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed mb-6">
                        If rival releases Oncology drug X ahead of schedule, market share drops by <span className="text-rose-500 font-bold">4.2%</span>. 
                        <span className="text-amber-500 ml-1 font-medium">JARVIS recommends: Strategic M&A acceleration in EU market.</span>
                    </p>
                    <button className="w-full py-3.5 rounded-2xl bg-amber-500 text-slate-950 text-[11px] font-black uppercase tracking-[0.2em] hover:bg-amber-400 transition-all hover:scale-[1.02] active:scale-95 shadow-xl shadow-amber-500/20">
                        Launch Counter-Sim
                    </button>
                </section>
            </div>
        </div>
    )
}

// --- EXECUTIVE FOOTER: STRATEGIC TIMELINE ---

export function ExecutiveFooter() {
    const { sentiment, confidence, isSensing } = useExecutiveReaction(true)

    return (
        <div className="h-28 border-t border-white/5 bg-slate-950/40 backdrop-blur-3xl px-12 flex items-center justify-between overflow-hidden">
            <div className="flex gap-12">
                <TimelineStep label="Short Term" goal="Market Price Stability" health={92} />
                <TimelineStep label="Medium Term" goal="Oncology Launch" health={78} />
                <TimelineStep label="Long Term" goal="Global Hub Consensus" health={45} />
            </div>

            <div className="flex items-center gap-6">
                <div className="flex flex-col items-end">
                    <div className="text-[9px] font-black text-amber-500 uppercase tracking-[0.2em] mb-1">Reaction Intelligence</div>
                    <SentimentBadge sentiment={sentiment} confidence={confidence} isSensing={isSensing} />
                </div>
                <div className={cn(
                    "h-12 w-12 rounded-full border border-amber-500/20 flex items-center justify-center bg-amber-500/5 transition-all group",
                    isSensing ? "ring-2 ring-amber-500/20" : ""
                )}>
                    <Zap className={cn("h-5 w-5 transition-all", isSensing ? "text-amber-500 fill-amber-500/20 animate-pulse" : "text-slate-600")} />
                </div>
            </div>
        </div>
    )
}

function SentimentBadge({ sentiment, confidence, isSensing }: { sentiment: ExecutiveSentiment, confidence: number, isSensing: boolean }) {
    if (!isSensing) {
        return (
            <div className="flex gap-1 items-center opacity-50">
                <div className="h-1.5 w-1.5 rounded-full bg-slate-500" />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Sensing Disabled</span>
            </div>
        )
    }

    const labels: Record<ExecutiveSentiment, string> = {
        neutral: "Neutral Scan",
        interested: "High Interest Detected",
        stressed: "Stress Response Flagged",
        agree: "Strategic Consensus",
        disagree: "Visual Disagreement"
    }

    const colors: Record<ExecutiveSentiment, string> = {
        neutral: "bg-slate-500",
        interested: "bg-amber-500",
        stressed: "bg-rose-500",
        agree: "bg-emerald-500",
        disagree: "bg-orange-500"
    }

    return (
        <div className="flex flex-col items-end gap-0.5">
            <div className="flex gap-1 items-center">
                <div className={cn("h-1.5 w-1.5 rounded-full animate-pulse", colors[sentiment])} />
                <span className={cn("text-[10px] font-bold uppercase tracking-widest", sentiment === "neutral" ? "text-slate-200" : "text-white")}>
                    {labels[sentiment]}
                </span>
            </div>
            <div className="text-[8px] font-black text-slate-500 uppercase tracking-tighter tabular-nums">Confidence: {confidence.toFixed(1)}%</div>
        </div>
    )
}

// --- HELPER COMPONENTS ---

function MarketTicker({ symbol, price, change, isUp, label }: { symbol: string, price: string, change: string, isUp: boolean, label: string }) {
    return (
        <div className="flex items-center justify-between py-2 border-b border-white/5 group hover:bg-white/[0.02] px-2 rounded-lg transition-colors">
            <div className="flex items-center gap-3">
                <div className="text-xs font-black text-white">{symbol}</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-widest">{label}</div>
            </div>
            <div className="flex flex-col items-end">
                <div className="text-[11px] font-bold text-white">${price}</div>
                <div className={cn("text-[9px] font-black flex items-center gap-0.5", isUp ? "text-emerald-500" : "text-rose-500")}>
                    {isUp ? <ArrowUpRight className="h-2 w-2" /> : <ArrowDownRight className="h-2 w-2" />}
                    {change}
                </div>
            </div>
        </div>
    )
}

function RiskMetric({ label, score, status }: { label: string, score: number, status: string }) {
    const isDangerous = score > 50
    return (
        <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5">
            <div className="text-[8px] font-black uppercase tracking-widest text-slate-500 mb-1">{label}</div>
            <div className="flex items-end justify-between">
                <div className={cn("text-lg font-black", isDangerous ? "text-rose-500" : "text-emerald-500")}>{score}</div>
                <div className="text-[8px] font-bold text-slate-400 bg-white/5 px-1.5 py-0.5 rounded tracking-tighter uppercase">{status}</div>
            </div>
            <div className="mt-2 h-1 bg-white/5 rounded-full overflow-hidden">
                <div 
                    className={cn("h-full", isDangerous ? "bg-rose-500" : "bg-emerald-500")} 
                    style={{ width: `${score}%` }} 
                />
            </div>
        </div>
    )
}

function IntelItem({ title, desc, time, type }: { title: string, desc: string, time: string, type: string }) {
    return (
        <div className="relative pl-4 border-l-2 border-amber-500/30 py-1">
            <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest">{type}</span>
                <span className="text-[8px] text-slate-500">{time}</span>
            </div>
            <div className="text-[11px] font-bold text-white mb-0.5">{title}</div>
            <p className="text-[10px] text-slate-500 leading-snug">{desc}</p>
        </div>
    )
}

function AgentSimulationCard({ name, target, strategy, confidence, status }: { name: string, target: string, strategy: string, confidence: number, status: string }) {
    return (
        <div className="group border border-white/5 hover:border-amber-500/30 bg-white/[0.02] hover:bg-amber-500/[0.03] p-4 rounded-2xl transition-all">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <Target className="h-3 w-3 text-amber-500" />
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">{name}</span>
                </div>
                <div className="text-[9px] font-bold text-amber-500/60 bg-amber-500/10 px-2 py-0.5 rounded-full">{confidence}% Match</div>
            </div>
            <div className="flex flex-col gap-1 mb-3">
                <div className="text-[9px] text-slate-500 uppercase tracking-widest">Target Rival</div>
                <div className="text-xs font-bold text-white">{target}</div>
            </div>
            <div className="flex flex-col gap-1 mb-4">
                <div className="text-[9px] text-slate-500 uppercase tracking-widest">Suspected Strategy</div>
                <div className="text-[11px] font-medium text-slate-200">{strategy}</div>
            </div>
            <div className="flex items-center gap-2 pt-3 border-t border-white/5">
                <div className="h-1 w-1 rounded-full bg-amber-500 animate-ping" />
                <span className="text-[9px] font-medium text-amber-500/80 italic">{status}</span>
            </div>
        </div>
    )
}

function TimelineStep({ label, goal, health }: { label: string, goal: string, health: number }) {
    return (
        <div className="flex flex-col gap-1">
            <div className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">{label}</div>
            <div className="text-[12px] font-bold text-white uppercase tracking-widest">{goal}</div>
            <div className="flex items-center gap-2 mt-1">
                <div className="w-24 h-1 bg-white/5 rounded-full overflow-hidden">
                    <div 
                        className={cn("h-full", health > 80 ? "bg-emerald-500" : health > 50 ? "bg-amber-500" : "bg-rose-500")} 
                        style={{ width: `${health}%` }} 
                    />
                </div>
                <span className="text-[9px] font-bold text-slate-400 tabular-nums">{health}%</span>
            </div>
        </div>
    )
}
