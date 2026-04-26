'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  Microscope,
  Info,
  Layers,
  ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function SynthesisSidebar() {
  return (
    <div className="w-[400px] flex flex-col gap-6 animate-in fade-in slide-in-from-right-4 duration-700">
      {/* Forest Analysis Plot */}
      <div className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] rounded-[2.5rem] p-8 space-y-8 shadow-2xl relative overflow-hidden">
         <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
            <Layers className="w-24 h-24 text-blue-400 rotate-12" />
         </div>
         
         <div className="flex items-center justify-between relative z-10">
            <div className="space-y-1">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.3em] text-text-muted">Forest Analysis</h3>
              <p className="text-[11px] font-mono text-blue-400/60 uppercase tracking-tighter">Bayesian Mesh Update</p>
            </div>
            <BarChart3 className="w-5 h-5 text-blue-400/40" />
         </div>

         <div className="space-y-8 py-4 relative z-10">
            {/* Forest Row 1 */}
            <div className="space-y-3 group cursor-help">
               <div className="flex justify-between text-[10px] font-mono">
                 <span className="text-white/60 group-hover:text-white transition-colors">TRIAL-001</span>
                 <span className="text-blue-400">HR 0.62 [0.55-0.69]</span>
               </div>
               <div className="relative h-6 flex items-center">
                  <div className="absolute inset-x-0 h-px bg-white/5" />
                  <div className="absolute left-1/2 w-px h-4 bg-white/10" />
                  <div className="absolute left-[30%] right-[45%] h-[1.5px] bg-blue-500/40" />
                  <div className="absolute left-[37.5%] w-2.5 h-2.5 bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.5)] rounded-sm" />
               </div>
            </div>

            {/* Forest Row 2 */}
            <div className="space-y-3 group cursor-help">
               <div className="flex justify-between text-[10px] font-mono">
                 <span className="text-white/60 group-hover:text-white transition-colors">EURO-B</span>
                 <span className="text-violet-400">HR 0.68 [0.58-0.78]</span>
               </div>
               <div className="relative h-6 flex items-center">
                  <div className="absolute inset-x-0 h-px bg-white/5" />
                  <div className="absolute left-1/2 w-px h-4 bg-white/10" />
                  <div className="absolute left-[35%] right-[35%] h-[1.5px] bg-violet-500/40" />
                  <div className="absolute left-[41%] w-2.5 h-2.5 bg-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.5)] rounded-sm" />
               </div>
            </div>

            {/* Aggregate Row */}
            <div className="pt-8 border-t border-white/[0.05] space-y-6">
               <div className="flex justify-between text-[12px] font-mono font-bold">
                 <span className="text-white/40 tracking-widest uppercase">AGGREGATE EFFECT</span>
                 <span className="text-blue-400">HR 0.65 [0.59-0.71]</span>
               </div>
               <div className="relative h-8 flex items-center">
                  <div className="absolute inset-x-0 h-px bg-white/10" />
                  <div className="absolute left-1/2 w-px h-full bg-white/20" />
                  <div className="absolute left-[32%] right-[40%] h-4 bg-blue-500/20 border-x border-blue-500/40" />
                  <div className="absolute left-[38%] w-4 h-4 bg-blue-600/30 border border-blue-400 rotate-45 shadow-[0_0_24px_rgba(59,130,246,0.4)]" />
               </div>
            </div>
         </div>

         <div className="bg-blue-500/[0.05] border border-blue-500/10 rounded-2xl p-5 flex gap-4 backdrop-blur-md">
            <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <p className="text-[11px] font-mono text-blue-100/60 leading-relaxed">
              Meta-analysis suggests high consistency. **GRADE Certainty: Moderate.** Minimal heterogeneity identified ($I^2 = 12\%$).
            </p>
         </div>
      </div>

      {/* Bias Assessment */}
      <div className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] rounded-[2rem] p-6 space-y-4">
         <h4 className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-text-muted flex items-center gap-2">
            <Microscope className="w-4 h-4 text-violet-400" /> GRADE Quality Audit
         </h4>
         <div className="space-y-2">
            {[
              { label: 'Risk of Bias', score: 'Low', color: 'emerald' },
              { label: 'Inconsistency', score: 'Minimal', color: 'emerald' },
              { label: 'Indirectness', score: 'Moderate', color: 'amber' },
              { label: 'Imprecision', score: 'Low', color: 'emerald' }
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between p-3 bg-white/[0.01] rounded-xl border border-white/5">
                 <span className="text-[10px] font-mono text-text-muted">{item.label}</span>
                 <span className={cn(
                   "text-[9px] font-mono uppercase tracking-widest",
                   item.color === 'emerald' ? "text-emerald-400" : "text-amber-400"
                 )}>{item.score}</span>
              </div>
            ))}
         </div>
      </div>

      {/* Decision Gateway */}
      <div className="mt-auto bg-blue-600/10 border border-blue-500/20 rounded-[2.5rem] p-8 flex flex-col gap-6 shadow-2xl relative overflow-hidden group">
         <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
         <div className="flex items-center gap-3 relative z-10">
           <div className="w-8 h-8 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400">
              <TrendingUp className="w-4 h-4" />
           </div>
           <h4 className="text-[10px] font-mono uppercase tracking-[0.3em] text-blue-400 font-bold">Decision Gateway</h4>
         </div>
         <p className="text-xs font-mono leading-relaxed text-white/60 relative z-10 italic">
            Statistical power exceeds threshold (0.94). Findings demonstrate clinical significance for the target population.
         </p>
         <button className="w-full py-4 bg-blue-500 text-white rounded-2xl text-[10px] font-mono font-bold uppercase tracking-[0.3em] hover:bg-blue-400 transition-all shadow-xl shadow-blue-500/20 active:scale-95 relative z-10 flex items-center justify-center gap-2 group/btn">
            GENERATE DRAFT DOSSIER <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
         </button>
      </div>
    </div>
  );
}
