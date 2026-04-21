"use client"

import { useProtocolStore } from "@/lib/stores/protocol-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card"
import { Progress } from "@/components/atomic/progress"
import { BrainCircuit, Zap, CheckCircle2, ShieldAlert, ArrowUpRight, BarChart3, Database, Workflow, Sparkles, Bot } from "lucide-react"
import { Button } from "@/components/atomic/button"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/atomic/page-header"
import { Badge } from "@/components/atomic/badge"

export default function FlywheelDashboard() {
  const { protocols } = useProtocolStore()

  const stats = [
    { label: 'Protocols Drafted', value: protocols.length, icon: BrainCircuit, color: 'text-primary' },
    { label: 'Evidence Grounded', value: protocols.reduce((acc, p) => acc + (p?.groundingLinks?.length || 0), 0), icon: Database, color: 'text-success' },
    { label: 'Feasibility Pings', value: 24, icon: Zap, color: 'text-warning' },
    { label: 'Decision Locked', value: protocols.filter(p => p.status === 'completed').length, icon: CheckCircle2, color: 'text-blue-500' },
  ]

  return (
    <div className="space-y-10 p-8 max-w-7xl mx-auto min-h-screen pb-20">
      <PageHeader
        title="Protocol"
        secondaryTitle="Flywheel"
        description="Autonomous agentic orchestration of clinical evidence and institutional protocol synthesis."
        badge="Sovereign Management"
        badgeVariant="indigo"
        icon={BrainCircuit}
      >
        <div className="flex gap-4">
           <Link href="/research-notebook">
              <Button variant="outline" className="border-primary/20 bg-background/50 backdrop-blur-md text-primary hover:bg-primary/5 rounded-2xl font-black uppercase tracking-widest text-[11px] px-6 h-12 shadow-premium">
                 <Sparkles className="h-4 w-4 mr-2" />
                 Synthesize from Notebook
              </Button>
           </Link>
           <Link href="/protocol-engine/canvas">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-2xl font-black uppercase tracking-widest text-[11px] px-8 h-12 shadow-premium shadow-primary/20">
                 <Zap className="h-4 w-4 mr-2" />
                 Launch Authoring Canvas
              </Button>
           </Link>
        </div>
      </PageHeader>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-slate-200/50 dark:border-white/5 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl shadow-premium hover:shadow-glow hover:border-primary/30 transition-all duration-300 hover:-translate-y-1 group rounded-3xl">
            <CardContent className="p-7">
              <div className="flex items-center justify-between">
                 <div className={cn("p-2.5 rounded-2xl bg-slate-100 dark:bg-white/5 group-hover:scale-110 transition-transform", stat.color.replace('text-', 'bg-').replace('600', '500/10').replace('500', '500/10'))}>
                    <stat.icon className={cn("h-5 w-5", stat.color)} />
                 </div>
                 <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter">{stat.value}</span>
              </div>
              <p className="text-[10px] font-black text-slate-400 mt-5 uppercase tracking-[0.2em]">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Synergistic Flow Card */}
        <Card className="border-primary/10 bg-primary/[0.02] dark:bg-primary/[0.03] shadow-premium glass-premium rounded-[2.5rem] overflow-hidden border">
          <CardHeader className="pb-4 pt-8 px-8">
            <CardTitle className="text-xl font-black flex items-center gap-3 text-slate-800 dark:text-white uppercase tracking-tight">
               <Workflow className="h-6 w-6 text-primary" />
               Agentic Synergy Flow
            </CardTitle>
          </CardHeader>
          <CardContent className="px-8 pb-8 space-y-8">
             <div className="space-y-5 bg-white/50 dark:bg-black/20 p-6 rounded-3xl border border-white/10">
                <div className="flex items-center justify-between text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                   <div className="flex items-center gap-2">
                       <Bot className="h-4 w-4 text-primary" />
                       <span>Feasibility Confidence</span>
                   </div>
                   <span className="text-primary">84.2%</span>
                </div>
                <Progress value={84} className="h-2.5 bg-primary/10 rounded-full" indicatorClassName="bg-primary" />
                <div className="relative">
                   <div className="absolute -left-4 top-0 bottom-0 w-1 bg-primary/30 rounded-full" />
                   <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-bold uppercase tracking-wide opacity-80">
                      Evidence Center has identified a high-match cohort in the OMAP Dataverse. Recommend immediate methodological lock and cohort provisioning.
                   </p>
                </div>
             </div>

             <div className="grid grid-cols-2 gap-5">
                <div className="p-5 rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/5 space-y-3 group hover:border-primary/50 transition-all cursor-pointer shadow-sm">
                   <div className="flex items-center justify-between">
                      <div className="h-8 w-8 rounded-xl bg-success/10 flex items-center justify-center">
                        <BarChart3 className="h-4 w-4 text-success" />
                      </div>
                      <ArrowUpRight className="h-3 w-3 text-slate-400 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                   </div>
                   <div>
                      <p className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-widest">RWE Pipeline</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">12 Active Pings</p>
                   </div>
                </div>
                <div className="p-5 rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/5 space-y-3 group hover:border-primary/50 transition-all cursor-pointer shadow-sm">
                   <div className="flex items-center justify-between">
                      <div className="h-8 w-8 rounded-xl bg-warning/10 flex items-center justify-center">
                        <ShieldAlert className="h-4 w-4 text-warning" />
                      </div>
                      <ArrowUpRight className="h-3 w-3 text-slate-400 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                   </div>
                   <div>
                      <p className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-widest">Risk Guard</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">0 Deviations</p>
                   </div>
                </div>
             </div>
          </CardContent>
        </Card>

        {/* Active Protocols Table Placeholder */}
        <Card className="border-slate-200 dark:border-white/5 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl shadow-premium rounded-[2.5rem] overflow-hidden">
           <CardHeader className="pb-4 pt-8 px-8">
             <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tight">Active Queue</CardTitle>
                <Badge variant="outline" className="rounded-lg border-primary/20 text-primary font-black uppercase text-[9px] tracking-widest bg-primary/5 px-2">Institutional</Badge>
             </div>
           </CardHeader>
           <CardContent className="p-0">
              <div className="divide-y divide-slate-100 dark:divide-white/5">
                 {protocols.length > 0 ? protocols.map(p => (
                   <div key={p.id} className="px-8 py-5 flex items-center justify-between hover:bg-white/60 dark:hover:bg-white/5 transition-all cursor-pointer group">
                      <div className="flex items-center gap-4">
                         <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/10 group-hover:scale-110 transition-transform">
                            <BrainCircuit className="h-5 w-5 text-primary" />
                         </div>
                         <div>
                            <p className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight">{p.title}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Modified {new Date(p.lastModified).toLocaleDateString()}</p>
                                <span className="h-1 w-1 rounded-full bg-slate-300 mx-1" />
                                <p className="text-[9px] font-bold text-primary uppercase tracking-widest">v1.0.{p?.versions?.length || 0}</p>
                            </div>
                         </div>
                      </div>
                      <div className="flex items-center gap-6">
                         <Badge 
                            className={cn(
                                "rounded-lg font-black uppercase text-[9px] tracking-widest px-2.5 py-1",
                                p.status === 'completed' ? "bg-success/10 text-success border-success/20" : "bg-primary/10 text-primary border-primary/20"
                            )}
                         >
                            {p.status}
                         </Badge>
                         <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-primary transition-colors" />
                      </div>
                   </div>
                 )) : (
                   <div className="p-24 text-center space-y-5">
                      <div className="flex justify-center">
                          <div className="h-16 w-16 rounded-[2rem] bg-slate-100 dark:bg-white/5 flex items-center justify-center border border-dashed border-slate-300 dark:border-white/10">
                             <Database className="h-6 w-6 text-slate-300" />
                          </div>
                      </div>
                      <div>
                          <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Empty Pipeline</p>
                          <p className="text-xs text-slate-500 mt-1 max-w-[200px] mx-auto leading-relaxed">No protocols have been initialized within this institutional vertex.</p>
                      </div>
                      <Link href="/protocol-engine/canvas">
                        <Button variant="link" className="text-primary font-black uppercase tracking-[0.2em] text-[10px] hover:no-underline hover:text-primary/70 transition-all">Start Drafting &rarr;</Button>
                      </Link>
                   </div>
                 )}
              </div>
           </CardContent>
        </Card>
      </div>
    </div>
  )
}
