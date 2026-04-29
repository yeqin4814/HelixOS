"use client"

import { useState } from "react"
import { Button } from "@/components/atomic/button"
import { 
  FileCheck, 
  Lock, 
  Unlock, 
  Activity, 
  History, 
  ChevronRight,
  Database,
  ShieldCheck,
  Zap,
  Globe,
  Plus
} from "lucide-react"
import { cn } from "@/lib/utils"
import { StakeholderType } from "@/lib/evidence-center/types"
import { Badge } from "@/components/atomic/badge"
import { motion } from "framer-motion"

interface GovernanceCenterProps {
  stakeholderMode?: StakeholderType;
  config?: any;
}

export function GovernanceCenter({
  stakeholderMode = 'general',
  config = { objectiveTitle: 'General Research' }
}: GovernanceCenterProps) {
  const [studies] = useState([
    {
      id: "ONCO-TTE-001",
      title: "Oncology Target Trial Emulation",
      subtitle: "Metastatic NSCLC First-line Pembrolizumab",
      status: "LOCKED",
      hash: "0x8f2a...ae4b",
      updated: "2H AGO",
      compliance: 98
    },
    {
      id: "CV-SAFE-042",
      title: "Cardiovascular Safety Cluster",
      subtitle: "DOAC vs. Warfarin in Renal Impairment",
      status: "EDITABLE",
      hash: "0xc12d...99d1",
      updated: "5M AGO",
      compliance: 85
    }
  ]);

  return (
    <div className="px-8 py-6 space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700 pb-12">
      {/* Action Toolbar Header */}
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner">
            <ShieldCheck className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Protocol Governance</h2>

          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button 
            variant="outline"
            className="h-10 px-6 text-[10px] font-black uppercase tracking-widest gap-2 bg-white dark:bg-slate-950 border-slate-200 dark:border-white/10 hover:bg-slate-50 transition-all rounded-xl"
          >
            <History className="h-4 w-4" />
            Audit Ledger
          </Button>
          <Button 
            className="h-10 px-6 text-[10px] font-black uppercase tracking-widest gap-2 shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 text-white rounded-xl active:scale-95 transition-all"
          >
            <Plus className="h-4 w-4" />
            Initiate Study
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-4">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 leading-none">Institutional Portfolio</h3>
            <div className="h-4 w-px bg-border" />
            <span className="text-[10px] font-bold text-primary tracking-widest uppercase">{studies.length} ACTIVE LEDGER ENTRIES</span>
          </div>
          
          <div className="flex items-center gap-2 text-slate-400">
            <Globe className="h-3.5 w-3.5" />
            <span className="text-[9px] font-black uppercase tracking-widest">Global Sync: Stable</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {studies.map((study, index) => (
            <motion.div 
              key={study.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="group relative bg-card/40 backdrop-blur-md border border-border rounded-[2.5rem] p-8 transition-all duration-500 hover:border-primary/40 hover:shadow-premium flex items-center gap-8 overflow-hidden"
            >
              <div className="absolute top-0 left-0 h-full w-1.5 bg-primary/20 group-hover:bg-primary transition-all duration-500" />
              <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              
              <div className="flex-1 space-y-6 relative z-10">
                <div className="flex items-center gap-4">
                  <Badge className={cn(
                    "text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest border-none",
                    study.status === 'LOCKED' 
                      ? "bg-emerald-500/10 text-emerald-600" 
                      : "bg-amber-500/10 text-amber-600"
                  )}>
                    {study.status}
                  </Badge>
                  <span className="text-[10px] font-black font-mono text-slate-400 tracking-tighter uppercase opacity-60">Hash: {study.hash}</span>
                  <div className="ml-auto flex items-center gap-4 opacity-40 group-hover:opacity-100 transition-opacity">
                     <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Auth: {study.updated}</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-2xl font-black text-foreground tracking-tighter uppercase group-hover:text-primary transition-colors leading-tight">
                    {study.title}
                  </h4>
                  <p className="text-sm font-bold text-muted-foreground tracking-tight mt-2 uppercase opacity-80">{study.subtitle}</p>
                </div>

                <div className="flex items-center gap-8">
                  <div className="flex items-center gap-2 px-4 py-2 bg-muted/30 border border-border rounded-xl">
                    <Database className="h-3.5 w-3.5 text-slate-400" />
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{study.id}</span>
                  </div>
                  
                  <div className="flex items-center gap-4 flex-1 max-w-[200px]">
                    <div className="flex-1 h-1.5 bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${study.compliance}%` }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className="h-full bg-primary shadow-[0_0_8px_rgba(var(--primary),0.4)]" 
                      />
                    </div>
                    <span className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-tighter tabular-nums">{study.compliance}% CERT</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 relative z-10">
                <Button 
                  variant="outline" 
                  className="h-14 w-14 rounded-2xl bg-white dark:bg-slate-950 border-slate-200 dark:border-white/10 hover:bg-primary hover:border-primary p-0 transition-all group/btn shadow-premium-subtle hover:shadow-premium"
                >
                  <ChevronRight className="h-6 w-6 text-slate-900 dark:text-white group-hover/btn:text-white group-hover/btn:translate-x-1 transition-all" />
                </Button>
                {study.status === 'EDITABLE' && (
                  <Button 
                    variant="ghost" 
                    className="h-9 px-4 text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-emerald-600 transition-colors"
                  >
                    Lock Registry
                  </Button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}