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
      <div className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] rounded-[2rem] p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <Radar className="w-5 h-5 animate-pulse" />
             </div>
             <div>
                <h4 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-white/90">Scout Agent</h4>
                <div className="flex items-center gap-1.5 mt-0.5">
                   <Circle className="w-1.5 h-1.5 fill-emerald-500 text-emerald-500" />
                   <span className="text-[9px] font-mono text-emerald-400/80 uppercase tracking-widest">Active Scouting</span>
                </div>
             </div>
          </div>
          <button className="p-2 hover:bg-white/5 rounded-lg transition-colors text-text-muted hover:text-white">
             <Settings2 className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
           <div className="p-4 bg-black/40 border border-white/5 rounded-2xl">
              <div className="text-[9px] font-mono text-text-muted mb-2 uppercase tracking-widest">Active Mission</div>
              <div className="text-xs font-mono text-white/70 line-clamp-2 leading-relaxed">
                 Monitoring "Oncology TKI" + "GLP-1 Neuro" across 12 regulatory feeds...
              </div>
           </div>
           <button className="w-full py-2.5 bg-blue-500 text-white rounded-xl text-[10px] font-mono font-bold uppercase tracking-[0.2em] shadow-lg shadow-blue-500/20 hover:scale-[1.02] transition-all active:scale-95">
              Refine Mission Scope
           </button>
        </div>
      </div>

      {/* Watchdog Monitor */}
      <div className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] rounded-[2rem] p-6 space-y-6">
         <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
               <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
               <h4 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-white/90">Watchdog</h4>
               <span className="text-[9px] font-mono text-text-muted uppercase tracking-widest">Retraction Monitor</span>
            </div>
         </div>

         <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
               <span className="text-[10px] font-mono text-emerald-400">RETRACTIONS DETECTED</span>
               <span className="text-sm font-mono text-emerald-400 font-bold">0</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/5 rounded-xl opacity-50">
               <span className="text-[10px] font-mono text-text-muted">ERRATA SIGNALS</span>
               <span className="text-sm font-mono text-white/40 font-bold">12</span>
            </div>
         </div>
      </div>

      {/* Saved Intelligence Streams */}
      <div className="flex-1 space-y-4">
         <div className="flex items-center justify-between px-2">
            <h4 className="text-[10px] font-mono font-bold uppercase tracking-[0.3em] text-text-muted">Saved Streams</h4>
            <button className="p-1.5 hover:bg-white/5 rounded-lg text-text-muted hover:text-white transition-all">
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
                className="w-full flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-2xl hover:bg-white/[0.05] transition-all group"
              >
                <div className="flex items-center gap-3">
                   <div className={cn(
                     "w-1.5 h-1.5 rounded-full",
                     stream.color === 'blue' ? 'bg-blue-500' : 
                     stream.color === 'amber' ? 'bg-amber-500' : 'bg-violet-500'
                   )} />
                   <span className="text-xs font-mono text-white/60 group-hover:text-white transition-colors">{stream.name}</span>
                </div>
                <span className="text-[10px] font-mono text-text-muted group-hover:text-blue-400 transition-colors">{stream.count}</span>
              </button>
            ))}
         </div>
      </div>
    </div>
  );
}
