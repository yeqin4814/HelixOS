'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageHeader } from '@/components/atomic/page-header';
import { 
  Check, 
  X, 
  ExternalLink, 
  ShieldCheck, 
  Beaker, 
  FileText, 
  BarChart3, 
  RefreshCw,
  LayoutGrid,
  Circle,
  Activity,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { pollClinicalSignals, ClinicalSignal } from '@/lib/actions/dossier/scout-actions';
import { useDossierTabs } from '@/hooks/use-dossier-tabs';
import { SurveillanceSidebar } from '@/components/dossier/surveillance-sidebar';
import { useToast } from '@/components/atomic/toast';

// Mock Data for Surveillance Feed
const INITIAL_DISCOVERIES = [
  {
    id: 'disc_001',
    title: 'Phase II Trial: ALK+ NSCLC Outcomes',
    source: 'PubMed',
    date: '2026-04-24',
    certainty: 'High',
    pico: {
      population: 'Advanced ALK+ Non-Small Cell Lung Cancer',
      intervention: 'Next-gen TKI (Brigatinib 180mg)',
      comparison: 'Standard Crizotinib',
      outcome: '34% improvement in PFS; ORR 78%',
    },
    abstract: 'A multi-center, randomized open-label trial demonstrating significant progression-free survival benefits...',
    tags: ['Oncology', 'TKI', 'Phase II'],
  },
  {
    id: 'disc_002',
    title: 'FDA MedWatch: SGLT2 Inhibitor Safety Update',
    source: 'FDA',
    date: '2026-04-25',
    certainty: 'Critical',
    pico: {
      population: 'T2D Patients with CKD',
      intervention: 'Dapagliflozin',
      comparison: 'N/A',
      outcome: 'Rare risk of euglycemic DKA identified in prolonged fasting',
    },
    abstract: 'Newly identified safety signal concerning metabolic acidosis in specific patient cohorts...',
    tags: ['Cardio', 'Safety', 'Regulatory'],
  },
  {
    id: 'disc_003',
    title: 'RWE Analysis: GLP-1 and Neuroprotection',
    source: 'ArXiv / RWD',
    date: '2026-04-23',
    certainty: 'Moderate',
    pico: {
      population: 'Early-stage Alzheimer Patients',
      intervention: 'Semaglutide 2.4mg',
      comparison: 'Matched Cohort (Non-GLP1)',
      outcome: '22% reduction in cognitive decline markers over 24 months',
    },
    abstract: 'Observational cohort study using administrative claims data and EHR records...',
    tags: ['Neuro', 'GLP-1', 'RWE'],
  }
];

function DiscoveryCard({ discovery, onEndorse, onDismiss }: { 
  discovery: typeof INITIAL_DISCOVERIES[0], 
  onEndorse: () => void, 
  onDismiss: () => void 
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ scale: 1.01 }}
      className="glass group relative rounded-2xl overflow-hidden p-6 transition-all duration-300 hover:border-cta/50 hover:shadow-xl dark:hover:shadow-[0_0_30px_rgba(34,197,94,0.05)] shadow-sm dark:shadow-none"
    >
      {/* Status Bar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className={cn(
            "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest",
            discovery.certainty === 'High' ? "bg-cta/10 text-cta" : 
            discovery.certainty === 'Critical' ? "bg-red-500/10 text-red-600 dark:text-red-400 animate-pulse" : 
            "bg-blue-500/10 text-blue-600 dark:text-blue-400"
          )}>
            {discovery.certainty} Certainty
          </span>
          <span className="text-muted-foreground text-[11px] font-mono font-bold">{discovery.source} • {discovery.date}</span>
        </div>
        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={onDismiss}
            className="p-2 hover:bg-error/10 rounded-full text-muted-foreground hover:text-error transition-colors"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
          <button 
            onClick={onEndorse}
            className="p-2 hover:bg-cta/10 rounded-full text-muted-foreground hover:text-cta transition-colors"
            title="Endorse to Synthesis"
          >
            <Check className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <h3 className="font-h2 text-xl mb-3 group-hover:text-primary transition-colors line-clamp-1">
        {discovery.title}
      </h3>

      {/* PICO Grid */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="space-y-1">
          <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider flex items-center gap-1 font-black">
            <Beaker className="w-3 h-3" /> Population
          </label>
          <p className="text-sm font-body-md line-clamp-2 text-foreground/90">{discovery.pico.population}</p>
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider flex items-center gap-1 font-black">
            <ShieldCheck className="w-3 h-3" /> Intervention
          </label>
          <p className="text-sm font-body-md line-clamp-2 text-foreground/90">{discovery.pico.intervention}</p>
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider flex items-center gap-1 font-black">
            <BarChart3 className="w-3 h-3" /> Outcome
          </label>
          <p className="text-sm font-body-md text-cta font-bold line-clamp-2">{discovery.pico.outcome}</p>
        </div>
        <div className="space-y-1 text-right">
           <button className="text-[10px] font-mono text-muted-foreground hover:text-foreground uppercase tracking-wider inline-flex items-center gap-1 transition-colors font-black">
             Full Abstract <ExternalLink className="w-2 h-2" />
           </button>
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 pt-4 border-t border-border/50">
        {discovery.tags.map(tag => (
          <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-muted/50 text-muted-foreground font-mono font-black border border-border">
            #{tag}
          </span>
        ))}
      </div>
    </motion.div>
  );
}
export default function SurveillancePage() {
  const tabs = useDossierTabs();
  const { showToast } = useToast();
  const [discoveries, setDiscoveries] = useState<ClinicalSignal[]>(INITIAL_DISCOVERIES as any);
  const [isPolling, setIsPolling] = useState(false);

  const poll = async () => {
    setIsPolling(true);
    try {
        const result = await pollClinicalSignals();
        if (result.success && result.signals.length > 0) {
            setDiscoveries(prev => [...result.signals, ...prev]);
            showToast({
                type: "success",
                title: "Scouting Complete",
                description: `Identified ${result.signals.length} new clinical signals from literature feeds.`
            });
        } else if (!result.success) {
            throw new Error(result.error || "Failed to reach literature feeds");
        }
    } catch (error: any) {
        console.error("Polling failed", error);
        showToast({
            type: "error",
            title: "Scouting Failed",
            description: error.message || "Autonomous scout agent encountered a network error."
        });
    } finally {
        setIsPolling(false);
    }
  };

  const removeDiscovery = (id: string) => {
    setDiscoveries(prev => prev.filter(d => d.id !== id));
  };

  return (
    <div className="space-y-12 pt-4 px-8 animate-in fade-in duration-700">
      <PageHeader
        title="Scientific"
        secondaryTitle="Surveillance"
        description="Continuous literature triage and regulatory scouting. Endorsed signals are routed to the Appraisal Lab for deep synthesis."
        badge={`${discoveries.length} Signals Active`}
        badgeVariant="violet"
        icon={LayoutGrid}
        tabs={tabs}
      >
        <div className="flex gap-2">
           <button 
             onClick={poll}
             disabled={isPolling}
             className="px-6 py-2.5 bg-blue-500 text-white rounded-xl text-xs font-mono font-bold hover:bg-blue-600 transition-all flex items-center gap-2 disabled:opacity-50 active:scale-95 shadow-lg shadow-blue-500/20 group"
           >
             {isPolling ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />}
             {isPolling ? 'SCOUTING...' : 'POLL LIVE FEEDS'}
           </button>
        </div>
      </PageHeader>

      <div className="flex gap-12">
        {/* Main Feed */}
        <div className="flex-1 space-y-6">
          <div className="flex items-center justify-between px-4 mb-6">
             <div className="flex items-center gap-3">
                <Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className="text-[10px] font-mono font-black uppercase tracking-[0.3em] text-muted-foreground">Live Intelligence Stream</span>
             </div>
             <div className="flex items-center gap-4 text-[10px] font-mono text-muted-foreground font-black">
                <span className="flex items-center gap-1.5"><Circle className="w-2 h-2 fill-emerald-500 text-emerald-500" /> FEED SYNCHRONIZED</span>
                <span className="opacity-40">|</span>
                <span>SORT BY RELEVANCE</span>
             </div>
          </div>

          <div className="grid gap-6">
            <AnimatePresence mode="popLayout">
              {discoveries.map((discovery) => (
                <DiscoveryCard 
                  key={discovery.id} 
                  discovery={discovery}
                  onEndorse={() => removeDiscovery(discovery.id)}
                  onDismiss={() => removeDiscovery(discovery.id)}
                />
              ))}
              
              {discoveries.length === 0 && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="py-32 text-center space-y-6 bg-muted/10 rounded-[3rem] border border-dashed border-border"
                >
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto">
                    <FileText className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-foreground/80 font-mono text-sm uppercase tracking-widest">Triage Queue Empty</p>
                    <p className="text-muted-foreground font-mono text-[10px] italic">Scout agent is actively monitoring global literature and regulatory feeds...</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Sidebar */}
        <SurveillanceSidebar />
      </div>
    </div>
  );
}

