"use client"

import { useProtocolStore } from "@/lib/stores/protocol-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { BrainCircuit, Zap, CheckCircle2, ShieldAlert, ArrowUpRight, BarChart3, Database, Workflow, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { cn } from "@/lib/utils"

export default function FlywheelDashboard() {
  const { protocols, activeProtocol } = useProtocolStore()

  const stats = [
    { label: 'Protocols Drafted', value: protocols.length, icon: BrainCircuit, color: 'text-indigo-600' },
    { label: 'Evidence Grounded', value: protocols.reduce((acc, p) => acc + p.groundingLinks.length, 0), icon: Database, color: 'text-emerald-600' },
    { label: 'Feasibility Pings', value: 24, icon: Zap, color: 'text-amber-600' },
    { label: 'Decision Locked', value: protocols.filter(p => p.status === 'completed').length, icon: CheckCircle2, color: 'text-blue-600' },
  ]

  return (
    <div className="space-y-8 p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
           <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Decision Flywheel</h1>
           <p className="text-slate-500 mt-1 uppercase text-[11px] font-bold tracking-[0.2em]">Protocol Engine × Evidence Center</p>
        </div>
        <div className="flex gap-2">
           <Link href="/research-notebook">
              <Button variant="outline" className="border-indigo-600/20 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 rounded-xl font-bold">
                 <Sparkles className="h-4 w-4 mr-2" />
                 Synthesize from Notebook
              </Button>
           </Link>
           <Link href="/protocol-engine/canvas">
              <Button className="bg-indigo-600 hover:bg-indigo-700 rounded-xl font-bold">
                 Open Authoring Canvas
              </Button>
           </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-slate-200 dark:border-slate-800 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                 <div className={cn("p-2 rounded-lg bg-slate-50 dark:bg-slate-900", stat.color.replace('text-', 'bg-').replace('600', '500/10'))}>
                    <stat.icon className={cn("h-5 w-5", stat.color)} />
                 </div>
                 <span className="text-2xl font-black text-slate-800 dark:text-slate-100">{stat.value}</span>
              </div>
              <p className="text-xs font-bold text-slate-500 mt-4 uppercase tracking-widest">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Synergistic Flow Card */}
        <Card className="border-indigo-500/20 bg-indigo-500/[0.02] shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
               <Workflow className="h-5 w-5 text-indigo-600" />
               Synergistic Flow
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
             <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-widest">
                   <span>Feasibility Confidence</span>
                   <span>84%</span>
                </div>
                <Progress value={84} className="h-2 bg-indigo-100 dark:bg-indigo-900/40" indicatorClassName="bg-indigo-600" />
                <p className="text-xs text-slate-500 leading-relaxed italic border-l-2 border-indigo-200 pl-4 py-1">
                   "Evidence Center has identified a high-match cohort in the OMAP Dataverse that satisfies the current PICO criteria. Recommend locking protocol for validation."
                </p>
             </div>

             <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-border space-y-2 group hover:border-indigo-500/50 transition-all cursor-pointer">
                   <div className="flex items-center justify-between">
                      <BarChart3 className="h-4 w-4 text-emerald-500" />
                      <ArrowUpRight className="h-3 w-3 text-slate-400 group-hover:text-indigo-500" />
                   </div>
                   <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest">RWE Pipeline</p>
                   <p className="text-[10px] text-slate-500">12 Active feasibility pings from APA</p>
                </div>
                <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-border space-y-2 group hover:border-indigo-500/50 transition-all cursor-pointer">
                   <div className="flex items-center justify-between">
                      <ShieldAlert className="h-4 w-4 text-amber-500" />
                      <ArrowUpRight className="h-3 w-3 text-slate-400 group-hover:text-indigo-500" />
                   </div>
                   <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest">Escalation</p>
                   <p className="text-[10px] text-slate-500">0 High-risk protocol deviations</p>
                </div>
             </div>
          </CardContent>
        </Card>

        {/* Active Protocols Table Placeholder */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
           <CardHeader className="pb-2">
             <CardTitle className="text-lg font-bold">Active Protocol Pipeline</CardTitle>
           </CardHeader>
           <CardContent className="p-0">
              <div className="divide-y divide-border">
                 {protocols.length > 0 ? protocols.map(p => (
                   <div key={p.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-900 transition-all">
                      <div className="flex items-center gap-3">
                         <div className="h-8 w-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/20 flex items-center justify-center">
                            <BrainCircuit className="h-4 w-4 text-indigo-600" />
                         </div>
                         <div>
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{p.title}</p>
                            <p className="text-[10px] text-slate-500">Modified {new Date(p.lastModified).toLocaleDateString()}</p>
                         </div>
                      </div>
                      <div className="flex items-center gap-4">
                         <span className="text-[10px] font-bold uppercase tracking-widest bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500">
                            {p.status}
                         </span>
                         <ArrowUpRight className="h-4 w-4 text-slate-400" />
                      </div>
                   </div>
                 )) : (
                   <div className="p-20 text-center space-y-2">
                      <p className="text-sm text-slate-500 italic">No protocols in pipeline.</p>
                      <Link href="/protocol-engine/canvas">
                        <Button variant="link" className="text-indigo-600 font-bold">Start drafting</Button>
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
