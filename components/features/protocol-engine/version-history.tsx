'use client'

import { useState } from 'react'
import { useProtocolStore, ProtocolVersion } from '@/lib/stores/protocol-store'
import { 
  History, 
  User, 
  Bot, 
  RotateCcw, 
  CheckCircle, 
  Search,
  Clock,
  ArrowRightLeft,
  ChevronRight,
  Sparkles,
  Target,
  Database
} from 'lucide-react'
import { format } from 'date-fns'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/atomic/badge'
import { Button } from '@/components/atomic/button'

export function VersionHistory() {
  const { activeProtocol, rollbackToVersion } = useProtocolStore()
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null)
  const [comparisonVersionId, setComparisonVersionId] = useState<string | null>(null)

  if (!activeProtocol) {
    return (
      <div className="flex flex-col items-center justify-center p-24 text-muted-foreground/30 text-center gap-6">
        <div className="h-20 w-20 rounded-[2rem] bg-white/[0.03] border border-white/5 flex items-center justify-center shadow-inner">
          <History className="w-10 h-10" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em]">No Active Consensus Stream Identified.</p>
      </div>
    )
  }

  const versions = activeProtocol.versions || []
  const selectedVersion = versions.find(v => v.id === selectedVersionId) || versions[0]
  const comparisonVersion = versions.find(v => v.id === comparisonVersionId)

  const handleRollback = (id: string) => {
    if (confirm('Initiate High-Fidelity State Restoration? Rollback will overwrite current transient edits.')) {
      rollbackToVersion(id)
    }
  }

  return (
    <div className="flex h-full bg-[#0D0E15] border-t border-white/5 overflow-hidden">
      {/* Timeline Sidebar */}
      <div className="w-80 border-r border-white/5 flex flex-col bg-white/[0.02]">
        <div className="p-6 border-b border-white/5 bg-white/[0.01] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-success/10 flex items-center justify-center border border-success/20 shadow-premium">
              <History className="w-4 h-4 text-success" />
            </div>
            <span className="font-black text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60">Historical Audit</span>
          </div>
          <Badge variant="outline" className="border-success/20 text-success bg-success/5 font-black text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-lg">
             {versions.length} Nodes
          </Badge>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
          {versions.length === 0 ? (
            <div className="p-8 text-center text-[10px] font-black text-muted-foreground/20 uppercase tracking-[0.3em] leading-relaxed py-24">
                Institutional Ledger Empty.<br/>Awaiting State Snapshot.
            </div>
          ) : (
            versions.map((version) => (
              <motion.button
                key={version.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => setSelectedVersionId(version.id)}
                className={cn(
                  "w-full p-5 rounded-2xl text-left transition-all duration-300 group border relative overflow-hidden",
                  selectedVersionId === version.id || (!selectedVersionId && versions[0].id === version.id)
                    ? "bg-white/[0.05] border-white/10 shadow-premium"
                    : "bg-transparent border-transparent hover:bg-white/[0.02] hover:border-white/5"
                )}
              >
                {(selectedVersionId === version.id || (!selectedVersionId && versions[0].id === version.id)) && (
                   <div className="absolute top-0 left-0 w-1 h-full bg-success shadow-[0_0_15px_rgba(16,185,129,0.3)]" />
                )}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      "p-1.5 rounded-lg border",
                      version.author.type === 'agent' ? "bg-primary/10 border-primary/20" : "bg-white/[0.05] border-white/5"
                    )}>
                      {version.author.type === 'agent' ? (
                        <Bot className="w-3.5 h-3.5 text-primary shadow-glow-primary" />
                      ) : (
                        <User className="w-3.5 h-3.5 text-muted-foreground" />
                      )}
                    </div>
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                      {version.author.name}
                    </span>
                  </div>
                  <span className="text-[9px] font-black text-muted-foreground/20 tracking-widest">
                    {format(new Date(version.timestamp), 'HH:mm:ss')}
                  </span>
                </div>
                
                <h4 className="text-xs font-semibold text-slate-200 line-clamp-1 mb-2 leading-relaxed tracking-tight">
                  {version.rationale}
                </h4>
                
                <div className="flex items-center justify-between mt-4">
                  <span className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-widest flex items-center gap-2">
                    <Clock className="w-3 h-3" />
                    {format(new Date(version.timestamp), 'MMM d, yyyy')}
                  </span>
                  {(selectedVersionId === version.id || (!selectedVersionId && versions[0].id === version.id)) ? (
                    <div className="h-1.5 w-1.5 rounded-full bg-success shadow-glow-emerald" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/20 group-hover:text-muted-foreground/40 transition-colors" />
                  )}
                </div>
              </motion.button>
            ))
          )}
        </div>
      </div>

      {/* Main Content Areas */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#0D0E15]">
        {!selectedVersion ? (
          <div className="flex-1 flex flex-col items-center justify-center p-24 text-muted-foreground/20 bg-dots-grid">
            <Clock className="w-20 h-20 mb-8 opacity-10" />
            <div className="space-y-4 text-center">
              <h3 className="text-sm font-black uppercase tracking-[0.3em]">Temporal Selection Required</h3>
              <p className="text-[10px] uppercase tracking-widest max-w-[240px] leading-relaxed mx-auto">
                Identify a historic record node to initiate high-fidelity state inspection.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="p-8 border-b border-white/5 bg-white/[0.01] flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-5">
                <div className="h-12 w-12 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-center shadow-inner group">
                  <History className="w-6 h-6 text-muted-foreground/40 group-hover:text-success transition-colors" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-tighter">Version Inspector</h2>
                  <p className="text-[10px] text-muted-foreground/40 uppercase tracking-[0.3em] font-black mt-1">
                    State Audit Map & Rationalized Diff
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button 
                  onClick={() => handleRollback(selectedVersion.id)}
                  className="bg-success hover:bg-emerald-600 text-white rounded-2xl h-12 px-8 shadow-premium shadow-emerald-500/20 font-black uppercase tracking-[0.2em] text-[10px] gap-3 transition-all active:scale-[0.98]"
                >
                  <RotateCcw className="w-4 h-4" />
                  Restore Active State
                </Button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-10 bg-dots-grid-dark relative">
              {/* Header Data Card */}
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-10 relative overflow-hidden group shadow- premium"
              >
                <div className="absolute top-0 right-0 p-12 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
                  <History className="w-64 h-64 rotate-12" />
                </div>
                
                <div className="grid grid-cols-3 gap-12 relative z-10">
                  <div className="space-y-4">
                    <span className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-[0.3em]">Originating Actor</span>
                    <div className="flex items-center gap-4 pt-1">
                      <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner border",
                        selectedVersion.author.type === 'agent' ? "bg-primary/10 border-primary/20 text-primary" : "bg-white/[0.05] border-white/5 text-muted-foreground"
                      )}>
                        {selectedVersion.author.type === 'agent' ? <Bot size={20} /> : <User size={20} />}
                      </div>
                      <div>
                        <div className="text-base font-black text-white uppercase tracking-tight mb-1">{selectedVersion.author.name}</div>
                        <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 border-white/10 rounded-lg">
                           {selectedVersion.author.type}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <span className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-[0.3em]">Temporal Marker</span>
                    <div className="pt-1">
                      <div className="text-base font-black text-white uppercase tracking-tight mb-1">
                        {format(new Date(selectedVersion.timestamp), 'MMMM d, yyyy')}
                      </div>
                      <div className="text-[10px] font-black text-muted-foreground/40 tracking-[0.2em] font-mono">
                        {format(new Date(selectedVersion.timestamp), 'HH:mm:ss (O)')}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <span className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-[0.3em]">Consensus ID</span>
                    <div className="pt-1">
                      <div className="text-[11px] font-mono text-muted-foreground/40 bg-white/[0.02] px-4 py-3 rounded-xl border border-white/5 truncate shadow-inner">
                        {selectedVersion.id}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-12 border-t border-white/5 pt-10">
                  <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-4 block">Transformation Rationale</span>
                  <div className="relative group/rationale">
                    <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-emerald-500/20 rounded-2xl blur opacity-25" />
                    <p className="relative text-base text-slate-100 leading-relaxed font-medium bg-[#0D0E15] p-8 rounded-3xl border border-white/5 shadow-inner">
                      {selectedVersion.rationale || 'No rationale provided for this temporal state.'}
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* PICO Grid Comparison */}
              <div className="space-y-6">
                <h3 className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-[0.4em] pl-4">Structural Audit Components</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <PICOField 
                    label="Population Node" 
                    value={selectedVersion.pico.population} 
                    color="primary"
                    icon={Target} 
                  />
                  <PICOField 
                    label="Outcome Objective" 
                    value={selectedVersion.pico.outcome} 
                    color="rose"
                    icon={Sparkles} 
                  />
                  <PICOField 
                    label="Intervention Logic" 
                    value={selectedVersion.pico.intervention} 
                    color="emerald"
                    icon={Database} 
                  />
                    <PICOField 
                    label="Comparator Baseline" 
                    value={selectedVersion.pico.comparison} 
                    color="amber"
                    icon={ArrowRightLeft} 
                  />
                </div>
              </div>

              <div className="p-8 rounded-[3rem] bg-white/[0.02] border border-white/5 shadow-premium">
                <h3 className="text-[10px] font-black text-muted-foreground/30 uppercase mb-8 tracking-[0.4em] text-center">Institutional Metadata Consistency</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center justify-between p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors shadow-inner">
                    <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest">Protocol Header</span>
                    <span className="text-xs font-black text-slate-200 uppercase tracking-tight">{selectedVersion.title}</span>
                  </div>
                  <div className="flex items-center justify-between p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors shadow-inner">
                    <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest">Grasp Status</span>
                    <Badge variant="outline" className={cn(
                      "text-[9px] font-black px-4 py-1.5 rounded-xl uppercase tracking-[0.2em] transition-all",
                      selectedVersion.status === 'locked' ? "border-rose-500/20 text-rose-500 bg-rose-500/5" : 
                      selectedVersion.status === 'completed' ? "border-success/20 text-success bg-success/5 shadow-glow-emerald" : 
                      "border-primary/20 text-primary bg-primary/5 shadow-glow-primary"
                    )}>
                      {selectedVersion.status}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function PICOField({ label, value, color, icon: Icon }: { label: string, value: string, color: string, icon: any }) {
  const colors = {
    primary: "border-primary/20 bg-primary/[0.02] text-primary shadow-premium hover:bg-primary/[0.05]",
    rose: "border-rose-500/20 bg-rose-500/[0.02] text-rose-500 shadow-premium hover:bg-rose-500/[0.05]",
    emerald: "border-success/20 bg-success/[0.02] text-success shadow-premium hover:bg-success/[0.05]",
    amber: "border-warning/20 bg-warning/[0.02] text-warning shadow-premium hover:bg-warning/[0.05]",
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={cn(
        "relative rounded-[2.5rem] border p-10 transition-all duration-500 group overflow-hidden",
        colors[color as keyof typeof colors]
      )}
    >
      <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-5 transition-opacity">
        <Icon className="w-32 h-32" />
      </div>
      <div className="flex items-center justify-between mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="h-4 w-4 bg-current opacity-20 rounded-sm" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">{label}</span>
        </div>
        <Icon className="w-5 h-5 opacity-40 group-hover:opacity-100 transition-opacity" />
      </div>
      <p className="text-base font-medium text-slate-100 leading-relaxed min-h-[4rem] relative z-10 tracking-tight">
        {value || <span className="text-[11px] font-black text-muted-foreground/20 uppercase tracking-[0.3em] py-6 block animate-pulse">Structural Node Record Missing</span>}
      </p>
    </motion.div>
  )
}
