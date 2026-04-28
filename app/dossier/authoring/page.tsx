'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageHeader } from '@/components/atomic/page-header';
import { 
  FileText, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  History, 
  Share2, 
  Lock, 
  ExternalLink,
  ChevronRight,
  Database,
  PenTool,
  Printer,
  Layout,
  BrainCircuit,
  ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDossierTabs } from '@/hooks/use-dossier-tabs';
import { AuthoringSidebar } from '@/components/dossier/authoring-sidebar';

// --- Mock Data & Types ---

const DRAFT_SECTIONS = [
  {
    id: 'sec_1',
    title: '11.4.2.3 Primary Efficacy Analysis',
    content: [
      { text: "In the primary efficacy population (ITT), the hazard ratio for progression-free survival was ", heat: 'none' },
      { text: "0.62 (95% CI, 0.55 to 0.69; p < 0.001)", heat: 'green', source: 'TRIAL-001, Table 14.2' },
      { text: ", demonstrating a statistically significant 38% reduction in the risk of disease progression or death. ", heat: 'none' },
      { text: "This result is consistent with meta-analytical findings across the TKI class in ALK+ patients.", heat: 'amber', source: 'Synthesis Model 4.2 (Inferred)' }
    ]
  },
  {
    id: 'sec_2',
    title: '11.4.3 Secondary Outcomes',
    content: [
      { text: "Objective response rate (ORR) was ", heat: 'none' },
      { text: "78.4% in the experimental arm", heat: 'green', source: 'TRIAL-001, Figure 2' },
      { text: " compared to 62.1% in the control arm. Median duration of response has not yet been reached at the time of this interim analysis.", heat: 'none' }
    ]
  }
];
export default function AuthoringStudio() {
  const tabs = useDossierTabs();
  const [selectedCitation, setSelectedCitation] = useState<any>(null);

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] overflow-hidden pt-4 px-8 space-y-6 animate-in fade-in duration-700">
      <PageHeader
        title="Authoring"
        secondaryTitle="Studio"
        description="Regulatory-grade drafting with hybrid deep-audit provenance. Scientific agents assist in evidence-to-draft mapping."
        badge="Regulatory Draft"
        badgeVariant="emerald"
        icon={PenTool}
        tabs={tabs}
      >
        <div className="flex gap-2">
            <button className="px-6 py-2.5 bg-muted rounded-xl border border-border text-xs font-mono font-bold hover:bg-muted/80 transition-all active:scale-95 flex items-center gap-2 group">
              <FileText className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors" /> SAVE DRAFT
            </button>
            <button className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-mono font-bold hover:bg-blue-700 shadow-xl shadow-blue-500/20 transition-all active:scale-95 flex items-center gap-2 group">
              <ShieldCheck className="w-3.5 h-3.5 text-white/80 group-hover:text-white transition-transform group-hover:rotate-12" /> SIGN & LOCK
            </button>
        </div>
      </PageHeader>

      <div className="flex gap-8 flex-1 overflow-hidden">
        {/* Left: Document Explorer */}
        <div className="w-64 hidden 2xl:flex flex-col gap-6">
           <div className="glass rounded-[2rem] p-6 flex flex-col gap-6 shadow-md">
              <div className="flex items-center gap-2">
                 <Layout className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                 <h4 className="text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground font-black">Document Structure</h4>
              </div>
              <div className="space-y-2">
                 {['Summary', 'Trial Design', 'Efficacy', 'Safety', 'Conclusion'].map((item, i) => (
                   <div key={item} className={cn(
                     "text-xs font-mono py-3 px-4 rounded-xl flex items-center justify-between group cursor-pointer transition-all",
                     item === 'Efficacy' ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground/80 hover:text-foreground hover:bg-muted font-bold"
                   )}>
                     <span>{item}</span>
                     {item === 'Efficacy' && <div className="w-1.5 h-1.5 rounded-full bg-cta shadow-[0_0_12px_rgba(34,197,94,0.8)]" />}
                   </div>
                 ))}
              </div>
           </div>
           
           <div className="mt-auto bg-primary/10 border border-primary/20 rounded-[2rem] p-6 space-y-4">
              <div className="flex items-center gap-2 text-primary">
                 <Database className="w-4 h-4" />
                 <span className="text-[10px] font-mono uppercase tracking-[0.2em] font-black">Librarian Sync</span>
              </div>
              <p className="text-[11px] leading-relaxed text-muted-foreground font-mono italic font-bold">
                Scientific Agent 'Librarian' has indexed 42 tables and 12 figures for this dossier.
              </p>
           </div>
        </div>

        {/* Center: The Scribe Editor */}
        <div className="glass flex-1 flex flex-col rounded-[3rem] overflow-hidden shadow-2xl relative">
           {/* Editor Toolbar */}
           <div className="px-10 py-6 border-b border-border/50 flex items-center justify-between bg-background/20 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center gap-6">
                 <div className="flex flex-col">
                    <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mb-1">Active Document</span>
                    <span className="text-sm font-mono font-bold tracking-tight text-foreground/90">STUDY_REPORT_V1.02.docx</span>
                 </div>
                 <div className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-bold border border-emerald-500/20 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    LIVE SYNC
                 </div>
              </div>
              <div className="flex items-center gap-4">
                 <button className="p-2.5 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-xl transition-all"><History className="w-5 h-5" /></button>
                 <button className="p-2.5 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-xl transition-all"><Share2 className="w-5 h-5" /></button>
                 <div className="w-px h-6 bg-border/50 mx-2" />
                 <button className="flex items-center gap-2 px-6 py-2 bg-foreground text-background dark:bg-white dark:text-black rounded-xl text-xs font-mono font-bold hover:scale-105 active:scale-95 transition-all shadow-lg">
                    <Lock className="w-3.5 h-3.5" /> SUBMISSION LOCK
                 </button>
              </div>
           </div>

           {/* Drafting Area */}
           <div className="flex-1 overflow-y-auto px-16 py-12 space-y-16 scroll-smooth custom-scrollbar">
              {DRAFT_SECTIONS.map((section) => (
                <div key={section.id} className="max-w-3xl mx-auto space-y-6">
                  <div className="flex items-center gap-4 text-muted-foreground/40">
                     <span className="text-[10px] font-mono tracking-widest uppercase">Section {section.id.split('_')[1]}</span>
                     <div className="h-px flex-1 bg-border/20" />
                  </div>
                  <h3 className="font-h1 text-2xl text-foreground tracking-tight">{section.title}</h3>
                  <div className="font-body-md text-lg leading-loose text-foreground/80 tracking-wide selection:bg-primary/20">
                     {section.content.map((chunk, i) => (
                       <span 
                         key={i}
                         onClick={() => chunk.source && setSelectedCitation(chunk)}
                         className={cn(
                           "transition-all duration-300 cursor-default px-0.5",
                           chunk.heat === 'green' && "text-emerald-600 dark:text-emerald-400 border-b border-emerald-500/30 cursor-pointer hover:bg-emerald-500/10",
                           chunk.heat === 'amber' && "text-amber-600 dark:text-amber-400 border-b border-amber-500/30 cursor-pointer hover:bg-amber-500/10",
                           selectedCitation === chunk && "bg-blue-500/10 ring-8 ring-blue-500/5 rounded-lg text-primary dark:text-white"
                         )}
                       >
                         {chunk.text}
                       </span>
                     ))}
                  </div>
                </div>
              ))}

              {/* End state indicator */}
              <div className="py-24 flex flex-col items-center justify-center gap-6 border-t border-dashed border-border/50 mt-12 opacity-40">
                 <div className="w-12 h-12 rounded-2xl bg-muted/50 flex items-center justify-center">
                    <PenTool className="w-6 h-6 text-muted-foreground" />
                 </div>
                 <p className="text-xs font-mono text-muted-foreground italic max-w-xs text-center leading-relaxed">
                   Scientific Agent 'Scribe' is currently drafting the Discussion section...
                 </p>
              </div>
           </div>
        </div>

        {/* Right: Audit Theater or Sidebar */}
        <div className="w-[400px]">
           <AnimatePresence mode="wait">
             {selectedCitation ? (
               <motion.div 
                 key="audit"
                 initial={{ opacity: 0, x: 20 }}
                 animate={{ opacity: 1, x: 0 }}
                 exit={{ opacity: 0, x: 20 }}
                 className="h-full flex flex-col gap-6"
               >
                 {/* Source Provenance Card */}
                 <div className="bg-card/90 border border-border/60 rounded-[2.5rem] p-8 flex flex-col gap-8 shadow-2xl backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                       <h4 className="text-[11px] font-mono uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400 flex items-center gap-2 font-black">
                          <CheckCircle2 className="w-4 h-4" /> Source Verified
                       </h4>
                       <span className="text-[10px] font-mono text-muted-foreground bg-muted px-2 py-1 rounded font-bold">REF: {selectedCitation.source}</span>
                    </div>

                    <div className="space-y-6">
                       <p className="text-xs font-mono text-muted-foreground italic leading-relaxed bg-muted/30 p-4 rounded-2xl border border-border/50">
                         "Extraction from Data Room Asset: {selectedCitation.source}. Verification hash matched at 09:42:11 UTC."
                       </p>
                       
                       {/* Mock Pixel-Perfect Table Crop */}
                       <div className="aspect-[4/3] bg-black border border-white/10 rounded-2xl relative overflow-hidden group shadow-2xl">
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent z-10" />
                          <div className="p-6 space-y-3 relative z-20">
                             <div className="h-5 w-2/3 bg-white/10 rounded-lg" />
                             <div className="grid grid-cols-4 gap-3">
                                {Array(20).fill(0).map((_, i) => (
                                  <div key={i} className={cn(
                                    "h-5 rounded-md",
                                    i === 6 ? "bg-emerald-500/40 border border-emerald-500/50" : "bg-white/5"
                                  )} />
                                ))}
                             </div>
                          </div>
                          <div className="absolute bottom-6 left-6 z-20 flex items-center gap-3">
                             <div className="px-3 py-1.5 bg-emerald-500 text-black rounded-lg font-mono font-bold text-xs shadow-lg shadow-emerald-500/20">MATCH: 0.62</div>
                             <div className="px-3 py-1.5 bg-white/10 backdrop-blur-md rounded-lg font-mono text-[10px] text-white/80">CONFIDENCE: 99.8%</div>
                          </div>
                       </div>
                    </div>

                    <div className="flex flex-col gap-3 pt-6 border-t border-border/50">
                       <button className="w-full py-3.5 bg-muted/50 hover:bg-muted border border-border/50 rounded-2xl text-[10px] font-mono font-bold uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 active:scale-95 group">
                          View Original PDF <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-foreground" />
                       </button>
                       <button className="w-full py-3.5 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 rounded-2xl text-[10px] font-mono font-bold uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 text-red-400 active:scale-95 group">
                          Flag Discrepancy <AlertCircle className="w-4 h-4 group-hover:animate-shake" />
                       </button>
                    </div>
                 </div>

                 <div className="bg-primary/5 border border-primary/10 rounded-[2rem] p-6 space-y-4">
                    <div className="flex items-center gap-2 text-primary">
                       <BrainCircuit className="w-4 h-4" />
                       <h5 className="text-[10px] font-mono font-bold uppercase tracking-[0.2em]">Agent Reasoning</h5>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed italic font-mono">
                      "This sentence was drafted based on a meta-analysis of three Phase III RCTs. The hazard ratio was prioritized from the ITT population as per regulatory preference for ITT over mITT in primary efficacy claims."
                    </p>
                 </div>
               </motion.div>
             ) : (
               <AuthoringSidebar key="sidebar" />
             )}
           </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
