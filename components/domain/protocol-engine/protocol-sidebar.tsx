"use client"

import { useProtocolStore } from "@/lib/stores/protocol-store"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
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
    <div className="w-80 border-r border-border bg-white dark:bg-slate-950 flex flex-col h-full">
      <div className="p-4 border-b border-border flex items-center justify-between bg-indigo-50/30 dark:bg-indigo-950/20">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-indigo-600" />
          Protocols
        </h2>
        <div className="flex gap-1">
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
            <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg hover:bg-indigo-100" aria-label="Upload Protocol">
              <Upload className="h-4 w-4 text-indigo-600" />
            </Button>
          </div>
          <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg hover:bg-indigo-100" onClick={createNewProtocol} aria-label="New Protocol">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-2">
          {protocols.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-muted-foreground italic">
              No protocols created yet.
            </div>
          ) : (
            protocols.map((protocol) => (
              <button
                key={protocol.id}
                onClick={() => setActiveProtocol(protocol)}
                className={cn(
                  "w-full flex flex-col gap-1 p-3 rounded-xl text-left transition-all group",
                  activeProtocol?.id === protocol.id
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                    : "hover:bg-indigo-50 dark:hover:bg-indigo-900/40 text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-800"
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-bold truncate max-w-[150px]">{protocol.title}</span>
                  <div className="flex items-center gap-1.5">
                    {protocol.status === 'researching' && (
                      <div className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
                    )}
                    <span className={cn(
                      "text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-widest",
                      activeProtocol?.id === protocol.id
                        ? "bg-white/20 text-white"
                        : "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                    )}>
                      {protocol.status}
                    </span>
                  </div>
                </div>
                
                {activeProtocol?.id === protocol.id && protocol.tasks && protocol.tasks.length > 0 && (
                  <div className="mt-2 space-y-1.5 p-2 rounded-lg bg-indigo-500/20 backdrop-blur-sm border border-white/10">
                    <div className="text-[9px] font-bold text-indigo-100 uppercase tracking-tighter flex items-center gap-1">
                      <BrainCircuit className="h-2.5 w-2.5" />
                      Refinement Tasks
                    </div>
                    {protocol.tasks.map(task => (
                      <div key={task.id} className="flex items-center gap-2 text-[10px] text-white/90">
                        <div className="h-1 w-1 rounded-full bg-indigo-300" />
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

      <div className="p-4 border-t border-border mt-auto">
        <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              <LayoutDashboard className="h-3 w-3" />
              Nexus Integration
            </div>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full justify-start gap-2 h-9 text-[11px] font-bold border-indigo-200 text-indigo-700 hover:bg-indigo-50"
            onClick={handleLaunchToNexus}
            disabled={!activeProtocol}
          >
            <Rocket className="h-3.5 w-3.5" />
            Launch to Evidence Center
          </Button>
          <div className="space-y-2 pt-1 border-t border-slate-200/50">
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              <Lock className="h-3 w-3" />
              Decision Rights
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-600 dark:text-slate-400">PICO Edit</span>
              <span className="text-indigo-600 font-bold">Granted</span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-600 dark:text-slate-400">Lock Logic</span>
              <span className="text-slate-400">Restricted</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

