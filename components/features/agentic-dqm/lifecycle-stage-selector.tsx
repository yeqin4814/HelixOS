"use client"

import * as React from "react"
import { Check, ChevronsUpDown, Layers, Database, Ship, Factory, Activity } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/atomic/button"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/atomic/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/atomic/popover"

const STAGES = [
    { id: "sample", name: "Sample", icon: Layers, description: "Small-scale validation" },
    { id: "ingestion", name: "Ingestion", icon: Database, description: "Dataset intake phase" },
    { id: "staging", name: "Staging", icon: Ship, description: "Certified staging area" },
    { id: "production", name: "Production", icon: Factory, description: "Golden warehouse" }
]

interface LifecycleStageSelectorProps {
    onSelectStage: (stageId: string) => void
    activeStageId: string
}

export function LifecycleStageSelector({ onSelectStage, activeStageId }: LifecycleStageSelectorProps) {
    const [open, setOpen] = React.useState(false)
    const activeStage = STAGES.find((s) => s.id === activeStageId)

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-[180px] justify-between bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-blue-600 shadow-sm transition-all h-9"
                >
                    <div className="flex items-center gap-2 truncate">
                        {activeStage ? (
                            <>
                                <activeStage.icon className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                                <span className="truncate font-black uppercase text-[10px] tracking-widest">{activeStage.name}</span>
                            </>
                        ) : (
                            <>
                                <Activity className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Select Stage</span>
                            </>
                        )}
                    </div>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[220px] p-0 border-slate-200 bg-white text-slate-800 shadow-xl ring-0" align="start">
                <Command className="bg-transparent" shouldFilter={false}>
                    <CommandList className="no-scrollbar">
                        <CommandGroup heading={<span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">Asset Lifecycle</span>}>
                            {STAGES.map((stage) => (
                                <CommandItem
                                    key={stage.id}
                                    value={stage.id}
                                    onSelect={() => {
                                        onSelectStage(stage.id)
                                        setOpen(false)
                                    }}
                                    onMouseDown={(e) => {
                                        // Use onMouseDown for immediate mouse-driven selection
                                        onSelectStage(stage.id)
                                        setOpen(false)
                                    }}
                                    style={{ pointerEvents: 'auto' }}
                                    className="flex items-center gap-3 p-3 cursor-pointer aria-selected:bg-blue-50 transition-colors"
                                >
                                    <stage.icon className={cn("h-4 w-4", activeStageId === stage.id ? "text-blue-600" : "text-slate-400")} />
                                    <div className="flex flex-col">
                                        <span className="font-black uppercase text-[10px] tracking-widest">{stage.name}</span>
                                        <span className="text-[8px] text-slate-500 font-bold uppercase tracking-tight">{stage.description}</span>
                                    </div>
                                    {activeStageId === stage.id && <Check className="ml-auto h-4 w-4 text-blue-600" />}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover >
    )
}
