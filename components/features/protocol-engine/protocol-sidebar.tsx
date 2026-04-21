"use client"

import { useProtocolStore } from "@/lib/stores/protocol-store"
import { Button } from "@/components/atomic/button"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { Separator } from "@/components/atomic/separator"
import { BrainCircuit, Plus, FileText, Settings, History, Lock, ChevronRight, BookOpen, Upload, Rocket, LayoutDashboard } from "lucide-react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

export default function ProtocolSidebar() {
  const router = useRouter()
  const { protocols, activeProtocol, setActiveProtocol, createNewProtocol, uploadProtocol } = useProtocolStore()

  const handleLaunchToNexus = () => {
    if (!activeProtocol) return
    const params = new URLSearchParams({
        population: activeProtocol.pico.population,
        intervention: activeProtocol.pico.intervention,
        comparator: activeProtocol.pico.comparison,
        outcome: activeProtocol.pico.outcome,
        source: activeProtocol.title,
        launch: 'true'
    })
    router.push(`/evidence-center?${params.toString()}`)
  }

  return (
    <div className="w-80 border-r border-border bg-[#0D0E15] flex flex-col h-full shadow-2xl relative z-10">
      <div className="p-5 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
        <h2 className="text-[10px] font-black flex items-center gap-2 uppercase tracking-[0.2em] text-muted-foreground/60">
          <BookOpen className="h-4 w-4 text-primary" />
          Master Protocols
        </h2>
        <div className="flex gap-1.5">
          <div className="relative">
            <input
              type="file"
              accept=".docx,.pdf"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (file) {
                  try {
                    await uploadProtocol(file)
                  } catch (err) {
                    console.error('Sidebar upload failed:', err)
                  }
                  e.target.value = ''
                }
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <Button size="icon" variant="ghost" className="h-9 w-9 rounded-xl hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all" aria-label="Upload Protocol">
              <Upload className="h-4 w-4" />
            </Button>
          </div>
          <Button size="icon" variant="ghost" className="h-9 w-9 rounded-xl hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all" onClick={createNewProtocol} aria-label="New Protocol">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-2">
          {protocols.length === 0 ? (
            <div className="px-6 py-12 text-center text-[10px] text-muted-foreground font-black uppercase tracking-widest leading-relaxed">
              No Protocols Cataloged.<br/>Initialize "New Master" to Begin.
            </div>
          ) : (
            protocols.map((protocol) => (
              <button
                key={protocol.id}
                onClick={() => setActiveProtocol(protocol)}
                className={cn(
                  "w-full flex flex-col gap-2 p-4 rounded-2xl text-left transition-all group relative overflow-hidden",
                  activeProtocol?.id === protocol.id
                    ? "bg-primary text-white shadow-premium shadow-primary/20 ring-1 ring-white/20"
                    : "hover:bg-white/[0.03] text-slate-400 dark:text-slate-500 border border-transparent"
                )}
              >
                <div className="flex items-center justify-between w-full relative z-10">
                  <span className="text-[11px] font-black truncate max-w-[150px] uppercase tracking-tight">{protocol.title}</span>
                  <div className="flex items-center gap-2">
                    {protocol.status === 'researching' && (
                      <div className="h-1.5 w-1.5 rounded-full bg-primary-foreground animate-pulse" />
                    )}
                    <span className={cn(
                      "text-[9px] px-2 py-0.5 rounded-lg font-black uppercase tracking-widest",
                      activeProtocol?.id === protocol.id
                        ? "bg-white/20 text-white"
                        : "bg-primary/10 text-primary"
                    )}>
                      {protocol.status}
                    </span>
                  </div>
                </div>
                
                {activeProtocol?.id === protocol.id && protocol.tasks && protocol.tasks.length > 0 && (
                  <div className="mt-3 space-y-2 p-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 relative z-10">
                    <div className="text-[9px] font-black text-white/50 uppercase tracking-[0.2em] flex items-center gap-2">
                      <BrainCircuit className="h-3 w-3 text-white" />
                      Refinement Tasks
                    </div>
                    {protocol.tasks.map(task => (
                      <div key={task.id} className="flex items-center gap-2 text-[10px] text-white font-medium">
                        <div className="h-1 w-1 rounded-full bg-white/40" />
                        <span className="truncate">{task.title}</span>
                      </div>
                    ))}
                  </div>
                )}

                <span className={cn(
                  "text-[9px] truncate w-full opacity-70 mt-1",
                  activeProtocol?.id === protocol.id ? "text-indigo-100" : "text-slate-500"
                )}>
                  Modified {new Date(protocol.lastModified).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </button>
            ))
          )}
        </div>
      </ScrollArea>

      <div className="p-6 border-t border-white/5 bg-white/[0.01]">
        <div className="p-4 rounded-[1.5rem] bg-white/[0.03] border border-white/5 space-y-4 shadow-inner">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[9px] font-black text-muted-foreground/60 uppercase tracking-[0.2em]">
              <LayoutDashboard className="h-3 w-3" />
              Nexus Hub
            </div>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full justify-start gap-2 h-10 text-[11px] font-black uppercase tracking-widest border-primary/20 text-primary hover:bg-primary/10 rounded-xl"
            onClick={handleLaunchToNexus}
            disabled={!activeProtocol}
          >
            <Rocket className="h-4 w-4" />
            Launch Center
          </Button>
          <div className="space-y-3 pt-3 border-t border-white/5">
            <div className="flex items-center gap-2 text-[9px] font-black text-muted-foreground/60 uppercase tracking-[0.2em]">
              <Lock className="h-3 w-3" />
              Access Control
            </div>
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
              <span className="text-muted-foreground/40">PICO Edit</span>
              <span className="text-success shadow-[0_0_8px_rgba(16,185,129,0.2)]">Granted</span>
            </div>
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
              <span className="text-muted-foreground/40">Lock Logic</span>
              <span className="text-warning">Restricted</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

