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
  ChevronRight
} from 'lucide-react'
import { format } from 'date-fns'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

export function VersionHistory() {
  const { activeProtocol, rollbackToVersion } = useProtocolStore()
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null)
  const [comparisonVersionId, setComparisonVersionId] = useState<string | null>(null)

  if (!activeProtocol) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-muted-foreground">
        <History className="w-12 h-12 mb-4 opacity-20" />
        <p>No protocol active to view history.</p>
      </div>
    )
  }

  const versions = activeProtocol.versions || []
  const selectedVersion = versions.find(v => v.id === selectedVersionId) || versions[0]
  const comparisonVersion = versions.find(v => v.id === comparisonVersionId)

  const handleRollback = (id: string) => {
    if (confirm('Are you sure you want to rollback to this version? Current unsaved changes might be lost.')) {
      rollbackToVersion(id)
    }
  }

  return (
    <div className="flex h-full bg-background/50 backdrop-blur-sm overflow-hidden">
      {/* Timeline Sidebar */}
      <div className="w-80 border-r border-border/50 flex flex-col bg-muted/20">
        <div className="p-4 border-b border-border/50 bg-background/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-emerald-500" />
            <span className="font-semibold text-sm tracking-tight text-foreground/80">Version Timeline</span>
          </div>
          <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full font-medium uppercase tracking-widest">
            {versions.length} Logs
          </span>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
          {versions.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm opacity-50 italic">
              No snapshots created yet.
            </div>
          ) : (
            versions.map((version) => (
              <motion.button
                key={version.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => setSelectedVersionId(version.id)}
                className={cn(
                  "w-full p-4 rounded-xl text-left transition-all duration-300 group border relative",
                  selectedVersionId === version.id || (!selectedVersionId && versions[0].id === version.id)
                    ? "bg-emerald-500/10 border-emerald-500/30 ring-1 ring-emerald-500/20"
                    : "bg-background/40 border-transparent hover:bg-muted/40 hover:border-border/50"
                )}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      "p-1.5 rounded-lg",
                      version.author.type === 'agent' ? "bg-purple-500/10" : "bg-blue-500/10"
                    )}>
                      {version.author.type === 'agent' ? (
                        <Bot className="w-3.5 h-3.5 text-purple-500" />
                      ) : (
                        <User className="w-3.5 h-3.5 text-blue-500" />
                      )}
                    </div>
                    <span className="text-xs font-medium text-foreground/90">
                      {version.author.name}
                    </span>
                  </div>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {format(new Date(version.timestamp), 'HH:mm:ss')}
                  </span>
                </div>
                
                <h4 className="text-xs font-semibold text-foreground/80 line-clamp-1 mb-1 leading-relaxed">
                  {version.rationale}
                </h4>
                
                <div className="flex items-center justify-between mt-3 text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1 opacity-70">
                    <Clock className="w-3 h-3" />
                    {format(new Date(version.timestamp), 'MMM d, yyyy')}
                  </span>
                  {selectedVersionId === version.id ? (
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  ) : (
                    <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  )}
                </div>
              </motion.button>
            ))
          )}
        </div>
      </div>

      {/* Main Content Areas */}
      <div className="flex-1 flex flex-col min-w-0">
        {!selectedVersion ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-muted-foreground bg-dots-grid">
            <Clock className="w-16 h-16 mb-4 opacity-10" />
            <h3 className="text-lg font-semibold opacity-40">No Versions Available</h3>
            <p className="text-sm opacity-30 max-w-xs text-center">
              Select a snapshot from the timeline to view details or perform a rollback.
            </p>
          </div>
        ) : (
          <>
            <div className="p-4 border-b border-border/50 bg-background/60 flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500/10 rounded-xl">
                  <History className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-foreground/90 tracking-tight">Version Inspector</h2>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">
                    Snapshot Detail & PICO Analysis
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleRollback(selectedVersion.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-xl text-xs font-bold hover:bg-emerald-600 transition-all active:scale-95 shadow-lg shadow-emerald-500/20"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restore this Version
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-dots-grid">
              {/* Header Data Card */}
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-background/80 border border-border/50 rounded-2xl p-6 relative overflow-hidden group shadow-xl"
              >
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <History className="w-32 h-32 rotate-12" />
                </div>
                
                <div className="grid grid-cols-3 gap-8 relative z-10">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Author</span>
                    <div className="flex items-center gap-2 pt-1">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center",
                        selectedVersion.author.type === 'agent' ? "bg-purple-500/20 text-purple-500" : "bg-blue-500/20 text-blue-500"
                      )}>
                        {selectedVersion.author.type === 'agent' ? <Bot size={16} /> : <User size={16} />}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-foreground/90 leading-none mb-1">{selectedVersion.author.name}</div>
                        <div className="text-[10px] text-muted-foreground capitalize">{selectedVersion.author.type}</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Timestamp</span>
                    <div className="pt-1">
                      <div className="text-sm font-bold text-foreground/90 leading-none mb-1">
                        {format(new Date(selectedVersion.timestamp), 'MMMM d, yyyy')}
                      </div>
                      <div className="text-[10px] text-muted-foreground font-mono">
                        {format(new Date(selectedVersion.timestamp), 'HH:mm:ss (O)')}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Snapshot ID</span>
                    <div className="pt-1">
                      <div className="text-[11px] font-mono text-foreground/70 bg-muted/30 px-2 py-1 rounded border border-border/50 truncate">
                        {selectedVersion.id}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 border-t border-border/50 pt-6">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase mb-2 block">Change Rationale</span>
                  <p className="text-sm text-foreground/80 leading-relaxed font-medium bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/10 italic">
                    "{selectedVersion.rationale || 'No rationale provided for this snapshot.'}"
                  </p>
                </div>
              </motion.div>

              {/* PICO Grid Comparison */}
              <div className="grid grid-cols-2 gap-6">
                <PICOField 
                  label="Population" 
                  value={selectedVersion.pico.population} 
                  color="blue"
                  icon="Target" 
                />
                <PICOField 
                  label="Outcome" 
                  value={selectedVersion.pico.outcome} 
                  color="rose"
                  icon="Sparkles" 
                />
                <PICOField 
                  label="Intervention" 
                  value={selectedVersion.pico.intervention} 
                  color="emerald"
                  icon="Database" 
                />
                  <PICOField 
                  label="Comparator" 
                  value={selectedVersion.pico.comparison} 
                  color="amber"
                  icon="ArrowRightLeft" 
                />
              </div>

              <div className="bg-background/40 border border-border/50 rounded-2xl p-6">
                <h3 className="text-xs font-bold text-foreground/70 uppercase mb-4 tracking-widest">Metadata Comparison</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-muted/20 border border-border/20">
                    <span className="text-xs text-muted-foreground font-medium">Protocol Title</span>
                    <span className="text-xs font-bold text-foreground/80">{selectedVersion.title}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-muted/20 border border-border/20">
                    <span className="text-xs text-muted-foreground font-medium">Validation Status</span>
                    <span className={cn(
                      "text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-widest",
                      selectedVersion.status === 'locked' ? "bg-red-500/10 text-red-500" : 
                      selectedVersion.status === 'completed' ? "bg-emerald-500/10 text-emerald-500" : 
                      "bg-blue-500/10 text-blue-500"
                    )}>
                      {selectedVersion.status}
                    </span>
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

function PICOField({ label, value, color, icon }: { label: string, value: string, color: string, icon: string }) {
  const colors = {
    blue: "from-blue-500/20 to-blue-500/5 text-blue-500 border-blue-500/20",
    rose: "from-rose-500/20 to-rose-500/5 text-rose-500 border-rose-500/20",
    emerald: "from-emerald-500/20 to-emerald-500/5 text-emerald-500 border-emerald-500/20",
    amber: "from-amber-500/20 to-amber-500/5 text-amber-500 border-amber-500/20",
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "relative rounded-2xl border p-5 overflow-hidden group shadow-sm",
        colors[color as keyof typeof colors]
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">{label}</span>
      </div>
      <p className="text-sm font-medium text-foreground/90 leading-relaxed min-h-[4rem]">
        {value || <span className="text-muted-foreground italic font-normal py-4 block">No data in this snapshot.</span>}
      </p>
    </motion.div>
  )
}
