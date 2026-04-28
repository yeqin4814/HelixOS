'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  FileText, 
  BrainCircuit, 
  CheckCircle2, 
  Clock, 
  Database,
  Search,
  Activity,
  Zap,
  Target,
  Layout
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function AuthoringSidebar() {
  return (
    <div className="w-[400px] flex flex-col gap-6 animate-in fade-in slide-in-from-right-4 duration-700">
      {/* Target & Deadline */}
    <div className="bg-card/60 backdrop-blur-xl border border-border/60 rounded-[2rem] p-6 space-y-6 shadow-md">
        <div className="flex items-center justify-between">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
                 <Target className="w-5 h-5" />
              </div>
              <div>
                 <h4 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-foreground">Target Body</h4>
                 <div className="text-[9px] font-mono text-amber-600 dark:text-amber-400/80 uppercase tracking-widest mt-0.5 font-bold">FDA Sub-Type 21 CFR</div>
              </div>
           </div>
           <div className="text-right">
               <div className="text-xs font-mono text-foreground font-bold tracking-tight">T-14 DAYS</div>
           </div>
        </div>

         <div className="h-1.5 w-full bg-muted/50 rounded-full overflow-hidden border border-border/50">
           <div className="h-full w-[65%] bg-gradient-to-r from-amber-600 to-amber-400" />
        </div>
      </div>

      {/* Agent Fleet Status */}
      <div className="bg-card/50 backdrop-blur-xl border border-border/50 rounded-[2rem] p-6 space-y-6 shadow-sm">
          <h4 className="text-[10px] font-mono font-black uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-violet-500" /> Active Agent Fleet
         </h4>
         
         <div className="space-y-4">
            {[
              { name: 'Scribe', role: 'Drafting Findings', status: 'Working', color: 'blue' },
              { name: 'Librarian', role: 'Asset Mapping', status: 'Idle', color: 'emerald' },
              { name: 'Appraiser', role: 'GRADE Validation', status: 'Working', color: 'amber' }
            ].map((agent) => (
              <div key={agent.name} className="flex items-center justify-between group">
                <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-8 h-8 rounded-xl flex items-center justify-center border transition-all",
                      agent.status === 'Working' ? "bg-primary/10 border-primary/20 text-primary" : "bg-muted/20 border-border/50 text-muted-foreground/60"
                    )}>
                      <Zap className={cn("w-4 h-4", agent.status === 'Working' && "animate-pulse")} />
                   </div>
                    <div>
                       <div className="text-xs font-mono font-black text-foreground group-hover:text-primary transition-colors">{agent.name}</div>
                       <div className="text-[9px] font-mono text-muted-foreground uppercase tracking-tighter font-bold">{agent.role}</div>
                    </div>
                </div>
                 <div className={cn(
                   "px-2 py-0.5 rounded text-[8px] font-mono uppercase tracking-widest border font-black",
                   agent.status === 'Working' ? "bg-primary/5 border-primary/10 text-primary" : "bg-muted/20 border-border text-muted-foreground"
                 )}>
                   {agent.status}
                </div>
              </div>
            ))}
         </div>
      </div>

      {/* Asset Provenance Checklist */}
      <div className="flex-1 bg-card/50 backdrop-blur-xl border border-border/50 rounded-[2rem] p-6 flex flex-col gap-6 shadow-sm">
         <div className="flex items-center justify-between">
            <h4 className="text-[10px] font-mono font-black uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
               <Database className="w-4 h-4 text-primary" /> Asset Verification
            </h4>
            <span className="text-[10px] font-mono text-primary font-black tracking-widest">32/42</span>
         </div>

         <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="flex items-center justify-between p-3 bg-muted/20 border border-border rounded-xl hover:bg-muted/40 transition-all cursor-pointer group">
                 <div className="flex items-center gap-3">
                    {i < 4 ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Clock className="w-3.5 h-3.5 text-amber-500" />}
                    <span className="text-[10px] font-mono text-muted-foreground group-hover:text-foreground transition-colors font-bold">T-14.2_Primary_Efficacy</span>
                 </div>
                 <div className="text-[8px] font-mono text-muted-foreground/60 uppercase tracking-tighter font-black">SHA256</div>
              </div>
            ))}
         </div>
         
         <button className="mt-auto w-full py-2 bg-primary/10 hover:bg-primary/20 border border-primary/20 rounded-xl text-[10px] font-mono uppercase tracking-[0.2em] transition-all text-primary font-black">
            Open Data Room Registry
         </button>
      </div>
    </div>
  );
}
