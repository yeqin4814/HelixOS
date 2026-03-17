"use client"

import { useProtocolStore } from "@/lib/stores/protocol-store"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { BrainCircuit, Plus, FileText, Settings, History, Lock, ChevronRight, BookOpen, Upload } from "lucide-react"
import { cn } from "@/lib/utils"

export default function ProtocolSidebar() {
  const { protocols, activeProtocol, setActiveProtocol, createNewProtocol, uploadProtocol } = useProtocolStore()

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
              accept=".docx"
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
        <div className="p-2 space-y-1">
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
                    : "hover:bg-indigo-50 dark:hover:bg-indigo-900/40 text-slate-700 dark:text-slate-300"
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-bold truncate max-w-[150px]">{protocol.title}</span>
                  <span className={cn(
                    "text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-widest",
                    activeProtocol?.id === protocol.id
                      ? "bg-white/20 text-white"
                      : "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                  )}>
                    {protocol.status}
                  </span>
                </div>
                <span className={cn(
                  "text-[10px] truncate w-full opacity-70",
                  activeProtocol?.id === protocol.id ? "text-indigo-100" : "text-slate-500"
                )}>
                  Last modified {new Date(protocol.lastModified).toLocaleDateString()}
                </span>
              </button>
            ))
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-border mt-auto">
        <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            <Lock className="h-3 w-3" />
            Decision Rights
          </div>
          <div className="space-y-2">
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

