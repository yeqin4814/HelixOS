'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Radar, 
  ShieldAlert, 
  History, 
  Settings2, 
  Circle, 
  Search,
  Filter,
  Activity,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function SurveillanceSidebar() {
  return (
    <div className="w-80 flex flex-col gap-6 animate-in fade-in slide-in-from-right-4 duration-700">
      {/* Scout Agent Controller */}
      <div className="bg-card/60 backdrop-blur-xl border border-border/60 rounded-[2rem] p-6 space-y-6 shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <Radar className="w-5 h-5 animate-pulse" />
             </div>
             <div>
                <h4 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-foreground">Scout Agent</h4>
                <div className="flex items-center gap-1.5 mt-0.5">
                   <Circle className="w-1.5 h-1.5 fill-emerald-500 text-emerald-500" />
                   <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 uppercase tracking-widest font-bold">Active Scouting</span>
                </div>
             </div>
          </div>
          <button className="p-2 hover:bg-muted rounded-lg transition-colors text-muted-foreground hover:text-foreground">
             <Settings2 className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
           <div className="p-4 bg-muted border border-border/80 rounded-2xl">
              <div className="text-[9px] font-mono text-muted-foreground mb-2 uppercase tracking-widest font-black">Active Mission</div>
              <div className="text-xs font-mono text-foreground line-clamp-2 leading-relaxed font-bold">
                 Monitoring "Oncology TKI" + "GLP-1 Neuro" across 12 regulatory feeds...
              </div>
           </div>
           <button className="w-full py-2.5 bg-blue-600 text-white rounded-xl text-[10px] font-mono font-black uppercase tracking-[0.2em] shadow-lg shadow-blue-500/20 hover:scale-[1.02] transition-all active:scale-95">
              Refine Mission Scope
           </button>
        </div>
      </div>

      {/* Watchdog Monitor */}
      <div className="bg-card/40 backdrop-blur-xl border border-border/50 rounded-[2rem] p-6 space-y-6">
         <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
               <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
               <h4 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-foreground/90">Watchdog</h4>
               <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">Retraction Monitor</span>
            </div>
         </div>

         <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
               <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-bold">RETRACTIONS DETECTED</span>
               <span className="text-sm font-mono text-emerald-700 dark:text-emerald-400 font-black">0</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-muted border border-border rounded-xl opacity-80">
               <span className="text-[10px] font-mono text-muted-foreground font-bold">ERRATA SIGNALS</span>
               <span className="text-sm font-mono text-foreground/60 font-black">12</span>
            </div>
         </div>
      </div>

      {/* Saved Intelligence Streams */}
      <div className="flex-1 space-y-4">
         <div className="flex items-center justify-between px-2">
            <h4 className="text-[10px] font-mono font-black uppercase tracking-[0.3em] text-muted-foreground">Saved Streams</h4>
            <button className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground transition-all">
               <Activity className="w-3.5 h-3.5" />
            </button>
         </div>

         <div className="space-y-2">
            {[
              { name: 'NSCLC Pipeline', count: 12, color: 'blue' },
              { name: 'FDA Safety Alerts', count: 5, color: 'amber' },
              { name: 'RWE Exploratory', count: 8, color: 'violet' }
            ].map((stream) => (
              <button 
                key={stream.name}
                className="w-full flex items-center justify-between p-4 bg-muted/40 border border-border rounded-2xl hover:bg-muted transition-all group"
              >
                <div className="flex items-center gap-3">
                   <div className={cn(
                     "w-1.5 h-1.5 rounded-full",
                     stream.color === 'blue' ? 'bg-blue-500' : 
                     stream.color === 'amber' ? 'bg-amber-500' : 'bg-violet-500'
                   )} />
                   <span className="text-xs font-mono text-foreground group-hover:text-primary transition-colors font-bold">{stream.name}</span>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground group-hover:text-primary dark:group-hover:text-blue-400 transition-colors font-black">{stream.count}</span>
              </button>
            ))}
         </div>
      </div>
    </div>
  );
}
