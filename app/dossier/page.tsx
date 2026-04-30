'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/atomic/page-header';
import { 
  Plus, 
  Search, 
  ArrowRight, 
  LayoutGrid, 
  Microscope, 
  PenTool, 
  Activity, 
  CheckCircle2, 
  Clock,
  ScrollText,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDossierTabs } from '@/hooks/use-dossier-tabs';
import { EmptyState } from '@/components/atomic/empty-state';

const ACTIVE_DOSSIERS = [
  {
    id: 'dos_01',
    title: 'Asset-X: Phase III NSCLC Submission',
    status: 'Authoring',
    progress: 78,
    lastUpdate: '2h ago',
    tier: 'authoring',
    signals: 12
  },
  {
    id: 'dos_02',
    title: 'GLP-1 Expansion: Neuro-Indication',
    status: 'Synthesis',
    progress: 42,
    lastUpdate: '5h ago',
    tier: 'synthesis',
    signals: 4
  },
  {
    id: 'dos_03',
    title: 'Safety Surveillance: SGLT2 Portfolio',
    status: 'Surveillance',
    progress: 15,
    lastUpdate: '12m ago',
    tier: 'surveillance',
    signals: 89
  }
];

export default function DossierDashboard() {
  const tabs = useDossierTabs();
  return (
    <div className="space-y-12 pt-4 animate-in fade-in duration-700">
      <PageHeader
        title="Scientific"
        secondaryTitle="Dossiers"
        description="End-to-end evidence lifecycle management for Research Scientists."
        badge="Evidence Lab"
        badgeVariant="violet"
        icon={ScrollText}
        tabs={tabs}
      >
        <button className="flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-bold text-xs hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all active:scale-95 group">
           <Plus className="w-3.5 h-3.5 group-hover:rotate-90 transition-transform" /> NEW DOSSIER
        </button>
      </PageHeader>

      {/* Bento Grid Features */}
      <div className="grid grid-cols-12 gap-6">
        {/* Tier 1: Surveillance Card */}
         <Link href="/dossier/surveillance" className="col-span-12 md:col-span-4 group">
           <div className="h-full glass-quartz rounded-3xl p-8 flex flex-col gap-6 hover:bg-card dark:hover:bg-white/[0.06] transition-all duration-500 hover:-translate-y-1 shadow-sm dark:shadow-none">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                 <LayoutGrid className="w-6 h-6" />
              </div>
              <div>
                 <h3 className="font-heading font-bold text-xl mb-2 text-foreground">Literature Surveillance</h3>
                 <p className="text-sm text-muted-foreground leading-relaxed">Continuous discovery across clinical and regulatory feeds.</p>
              </div>
              <div className="mt-auto flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 tracking-widest uppercase">
                 EXPLORE SIGNALS <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
           </div>
         </Link>

        {/* Tier 2: Synthesis Card */}
         <Link href="/dossier/synthesis" className="col-span-12 md:col-span-4 group">
           <div className="h-full glass-quartz rounded-3xl p-8 flex flex-col gap-6 hover:bg-card dark:hover:bg-white/[0.06] transition-all duration-500 hover:-translate-y-1 shadow-sm dark:shadow-none">
              <div className="w-12 h-12 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
                 <Microscope className="w-6 h-6" />
              </div>
              <div>
                 <h3 className="font-heading font-bold text-xl mb-2 text-foreground">Appraisal Canvas</h3>
                 <p className="text-sm text-muted-foreground leading-relaxed">GRADE-weighted evidence mapping and dynamic meta-analysis.</p>
              </div>
              <div className="mt-auto flex items-center gap-2 text-xs font-bold text-violet-600 dark:text-violet-400 tracking-widest uppercase">
                 START SYNTHESIS <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
           </div>
         </Link>

        {/* Tier 3: Authoring Card */}
         <Link href="/dossier/authoring" className="col-span-12 md:col-span-4 group">
           <div className="h-full glass-quartz rounded-3xl p-8 flex flex-col gap-6 hover:bg-card dark:hover:bg-white/[0.06] transition-all duration-500 hover:-translate-y-1 shadow-sm dark:shadow-none">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform">
                 <PenTool className="w-6 h-6" />
              </div>
              <div>
                 <h3 className="font-heading font-bold text-xl mb-2 text-foreground">Authoring Studio</h3>
                 <p className="text-sm text-muted-foreground leading-relaxed">Regulatory-grade drafting with hybrid deep-audit provenance.</p>
              </div>
              <div className="mt-auto flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 tracking-widest uppercase">
                 OPEN STUDIO <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
           </div>
         </Link>

        {/* Active Workstreams List */}
            <div className="col-span-12 bg-card/50 dark:bg-white/[0.02] backdrop-blur-md border border-border/50 dark:border-white/[0.08] rounded-3xl overflow-hidden shadow-xl dark:shadow-2xl">
               <div className="px-8 py-5 border-b border-border/30 dark:border-white/[0.05] bg-muted/20 dark:bg-white/[0.01] flex items-center justify-between">
                  <h3 className="font-heading font-bold text-[10px] uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-3">
                     <Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Active Clinical Workstreams
                  </h3>
                  <div className="relative">
                     <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                     <input 
                       type="text" 
                       placeholder="SEARCH INDICATION..." 
                       className="bg-muted/50 dark:bg-black/60 border border-border dark:border-white/10 rounded-full py-2 pl-10 pr-6 text-[10px] tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all w-64"
                     />
                  </div>
               </div>
           
           <div className="divide-y divide-border/20 dark:divide-white/[0.03]">
              {ACTIVE_DOSSIERS.length > 0 ? (
                ACTIVE_DOSSIERS.map((dossier) => (
                  <Link 
                    key={dossier.id} 
                    href={`/dossier/${dossier.tier}`}
                    className="px-8 py-5 flex items-center justify-between group hover:bg-muted/40 dark:hover:bg-white/[0.03] transition-all duration-300"
                  >
                    <div className="flex items-center gap-8">
                        <div className="relative">
                          <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)] animate-pulse" />
                          <div className="absolute inset-0 rounded-full bg-blue-500 animate-ping opacity-20" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-heading font-bold text-lg text-foreground/90 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300">{dossier.title}</h4>
                          <div className="flex items-center gap-4 text-[9px] text-muted-foreground font-bold uppercase tracking-[0.15em]">
                              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3 h-3" /> {dossier.status}</span>
                              <span className="text-border/50">|</span>
                              <span className="text-blue-600 dark:text-blue-400 font-bold">{dossier.signals} ACTIVE SIGNALS</span>
                              <span className="text-border/50">|</span>
                              <span className="opacity-60">{dossier.id}</span>
                          </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-12">
                        <div className="flex flex-col items-end gap-1.5">
                          <div className="flex items-center gap-2 text-[9px] font-bold tracking-widest text-muted-foreground">
                              <span className="opacity-50 uppercase">READY FOR SUBMISSION</span>
                              <span className="text-foreground font-bold">{dossier.progress}%</span>
                          </div>
                          <div className="w-40 h-1 bg-muted dark:bg-white/5 rounded-full overflow-hidden border border-border/50 dark:border-white/[0.05]">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${dossier.progress}%` }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                                className="h-full bg-gradient-to-r from-blue-600 to-blue-400" 
                              />
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                          <div className="flex flex-col items-end">
                              <span className="text-[8px] opacity-40 uppercase tracking-tighter">Last Modified</span>
                              <span className="text-[10px]">{dossier.lastUpdate}</span>
                          </div>
                          <ChevronRight className="w-4 h-4 opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
                        </div>
                    </div>
                  </Link>
                ))
              ) : (
                <EmptyState
                  icon={ScrollText}
                  title="No Active Dossiers"
                  description="Your workspace is clear. Start a new scientific dossier to begin the evidence lifecycle."
                  actionLabel="[ CREATE FIRST DOSSIER ]"
                  onAction={() => {}}
                />
              )}
           </div>

           <div className="px-8 py-5 bg-muted/10 dark:bg-white/[0.01] text-left border-t border-border/30 dark:border-white/[0.03]">
              <button className="text-[9px] font-bold uppercase tracking-[0.4em] text-muted-foreground hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-300">
                 [ View Global Archive ]
              </button>
           </div>
        </div>
      </div>
    </div>
  );
}

