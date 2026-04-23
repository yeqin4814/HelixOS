"use client"

import { useState } from "react"
import { Button } from "@/components/atomic/button"
import { PageHeader } from "@/components/atomic/page-header"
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
  Globe
} from "lucide-react"
import { cn } from "@/lib/utils"
import { StakeholderType } from "@/lib/evidence-center/types"
import { Badge } from "@/components/atomic/badge"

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
    <div className="space-y-10 pb-20 relative">
      {/* Background Texture Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.07]" style={{ 
        backgroundImage: `radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)`,
        backgroundSize: '32px 32px' 
      }} />

      <PageHeader
        title="Protocol"
        secondaryTitle="Governance"
        description={stakeholderMode === 'regulator'
          ? "Standardize study lifecycle management, versioning, and regulatory audit-readiness across the evidence generation pipeline."
          : stakeholderMode === 'payer'
            ? "Manage value-based study portfolios and submission timelines with integrated compliance monitoring."
            : "Centralized study administration for multi-center research, policy enforcement, and evidence versioning."
        }
        badge={config.objectiveTitle}
        badgeVariant={stakeholderMode === 'regulator' ? 'indigo' : stakeholderMode === 'payer' ? 'emerald' : stakeholderMode === 'hcp' ? 'violet' : 'default'}
        icon={ShieldCheck}
        className="pb-0"
        size="compact"
        data-testid="governance-center-header"
      >
        <div className="flex gap-3">
          <Button 
            variant="outline"
            className="h-10 px-6 text-[10px] font-black uppercase tracking-widest gap-2 bg-white/50 dark:bg-white/5 border-slate-200 dark:border-white/10 hover:bg-white dark:hover:bg-white/10 transition-all text-slate-900 dark:text-white"
          >
            <History className="h-4 w-4" />
            Audit Ledger
          </Button>
          <Button 
            onClick={() => {/* New study button logic */}}
            className="h-10 px-6 text-[10px] font-black uppercase tracking-widest gap-2 shadow-premium bg-primary hover:bg-primary/90 text-white"
          >
            <Zap className="h-4 w-4 fill-current" />
            Initiate Study
          </Button>
        </div>
      </PageHeader>

      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 pb-4">
          <div className="flex items-center gap-4">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-muted-foreground/60 leading-none">Institutional Portfolio</h3>
            <div className="h-4 w-px bg-slate-200 dark:bg-white/10" />
            <span className="text-[10px] font-bold text-primary tracking-widest selection:bg-primary/30 uppercase">{studies.length} ACTIVE LEDGER ENTRIES</span>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Globe className="h-3 w-3 text-slate-400 dark:text-muted-foreground/40" />
              <span className="text-[9px] font-black text-slate-400 dark:text-muted-foreground/40 uppercase tracking-widest">Global Sync: Stable</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5">
          {studies.map((study) => (
            <div 
              key={study.id}
              className="group relative bg-card/80 backdrop-blur-xl border border-border rounded-3xl p-6 transition-all duration-500 hover:border-primary/40 hover:bg-card flex items-center gap-8 overflow-hidden shadow-sm hover:shadow-xl"
            >
              <div className="absolute top-0 left-0 h-full w-1 bg-primary/20 group-hover:bg-primary transition-colors" />
              
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-3">
                  <Badge className={cn(
                    "text-[8px] font-black px-2 py-0.5 rounded-full tracking-tighter transition-all border-none",
                    study.status === 'LOCKED' 
                      ? "bg-success/10 text-success" 
                      : "bg-warning/10 text-warning"
                  )}>
                    {study.status}
                  </Badge>
                  <span className="text-[10px] font-mono text-muted-foreground/40 tracking-widest">MD5: {study.hash}</span>
                  <div className="ml-auto flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                     <span className="text-[9px] font-black text-muted-foreground/30 uppercase tracking-widest">Last Auth: {study.updated}</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-xl font-black text-foreground tracking-tight uppercase group-hover:text-primary transition-colors leading-tight">{study.title}</h4>
                  <p className="text-xs font-bold text-muted-foreground tracking-wide mt-1">{study.subtitle}</p>
                </div>

                <div className="flex items-center gap-6 pt-2">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-xl">
                    <Database className="h-3 w-3 text-slate-400 dark:text-muted-foreground/40" />
                    <span className="text-[9px] font-black text-slate-500 dark:text-muted-foreground/60 uppercase tracking-widest">{study.id}</span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-1.5 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${study.compliance}%` }} />
                    </div>
                    <span className="text-[10px] font-black text-slate-400 dark:text-white/50 uppercase tracking-tighter">{study.compliance}% CERT</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Button 
                  variant="outline" 
                  className="h-12 w-12 rounded-2xl bg-white/50 dark:bg-white/5 border-slate-200 dark:border-white/10 hover:bg-primary hover:border-primary p-0 transition-all group/btn shadow-inner"
                >
                  <ChevronRight className="h-5 w-5 text-slate-900 dark:text-white group-hover/btn:text-white group-hover/btn:scale-125 transition-transform" />
                </Button>
                {study.status === 'EDITABLE' && (
                  <Button 
                    variant="ghost" 
                    className="h-9 px-4 text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-muted-foreground/40 hover:text-emerald-600 dark:hover:text-success transition-colors"
                  >
                    Lock Registry
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}