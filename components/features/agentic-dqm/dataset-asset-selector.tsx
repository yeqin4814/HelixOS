"use client"

import * as React from "react"
import { Check, ChevronsUpDown, Database, Beaker, Factory, Ship, Layers, Search } from "lucide-react"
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
import { DQMAssessmentAsset } from "@/packages/core/agents/src/agentic-dqm/types"

interface DatasetAssetSelectorProps {
    onSelectDataset: (datasetId: string) => void
    activeDatasetId: string
    selectedStage: string
    datasets: DQMAssessmentAsset[]
}

const STAGE_ICONS: Record<string, any> = {
    sample: Layers,
    ingestion: Database,
    staging: Ship,
    production: Factory
}

export function DatasetAssetSelector({ onSelectDataset, activeDatasetId, selectedStage, datasets }: DatasetAssetSelectorProps) {
    const [open, setOpen] = React.useState(false)

    // Filter by stage
    const filteredDatasets = React.useMemo(() => {
        return datasets.filter(d => d.stage === selectedStage)
    }, [selectedStage, datasets])

    const activeDataset = React.useMemo(() => {
        return filteredDatasets.find((d) => d.id === activeDatasetId) || filteredDatasets[0]
    }, [filteredDatasets, activeDatasetId])

    // Effect to auto-select first in stage if current is not in stage
    React.useEffect(() => {
        if (activeDataset && activeDataset.id !== activeDatasetId) {
            onSelectDataset(activeDataset.id)
        }
    }, [activeDataset, activeDatasetId, onSelectDataset])

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-[280px] justify-between bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-blue-600 shadow-sm transition-all h-9"
                >
                    <div className="flex items-center gap-2 truncate text-[11px] font-black uppercase tracking-wider">
                        {activeDataset ? (
                            <>
                                {React.createElement(STAGE_ICONS[activeDataset.stage] || Database, { className: "h-3.5 w-3.5 text-blue-600 shrink-0" })}
                                <span className="truncate">{activeDataset.name}</span>
                            </>
                        ) : (
                            <>
                                <Database className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                <span>Select Asset…</span>
                            </>
                        )}
                    </div>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[350px] p-0 border-slate-200 bg-white text-slate-800 shadow-xl ring-0" align="start">
                <Command className="bg-transparent" shouldFilter={false}>
                    <div className="flex items-center border-b border-slate-100 px-3">
                        <Search className="h-4 w-4 shrink-0 opacity-50 text-slate-500" />
                        <CommandInput placeholder="Search assets…" className="border-none focus:ring-0 text-[11px] font-bold h-11" />
                    </div>
                    <CommandList className="no-scrollbar max-h-[300px]">
                        <CommandEmpty>No asset found in this stage.</CommandEmpty>
                        <CommandGroup heading={<span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Context: {selectedStage}</span>}>
                            {filteredDatasets.map((dataset) => {
                                const Icon = STAGE_ICONS[dataset.stage] || Database
                                return (
                                    <CommandItem
                                        key={dataset.id}
                                        value={dataset.name}
                                        onSelect={() => {
                                            onSelectDataset(dataset.id)
                                            setOpen(false)
                                        }}
                                        onMouseDown={(e) => {
                                            onSelectDataset(dataset.id)
                                            setOpen(false)
                                        }}
                                        style={{ pointerEvents: 'auto' }}
                                        className="flex flex-col items-start gap-1 p-3 cursor-pointer aria-selected:bg-blue-50 transition-colors"
                                    >
                                        <div className="flex items-center justify-between w-full">
                                            <div className="flex items-center gap-2">
                                                <Icon className={cn("h-4 w-4", activeDatasetId === dataset.id ? "text-blue-600" : "text-slate-400")} />
                                                <span className="font-black text-[11px] uppercase tracking-wider">{dataset.name}</span>
                                            </div>
                                            {activeDatasetId === dataset.id && <Check className="h-4 w-4 text-blue-600" />}
                                        </div>
                                        <div className="flex items-center gap-3 mt-1">
                                            <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase">{dataset.rowCount.toLocaleString()} rows</span>
                                            <span className="text-slate-200">•</span>
                                            <span className={cn(
                                                "text-[8px] px-1.5 py-0.5 rounded-sm font-black uppercase tracking-tighter",
                                                dataset.riskLevel === 'High' ? "bg-red-50 text-red-700" :
                                                    dataset.riskLevel === 'Medium' ? "bg-amber-50 text-amber-700" :
                                                        "bg-emerald-50 text-emerald-700"
                                            )}>
                                                {dataset.riskLevel} Risk
                                            </span>
                                        </div>
                                    </CommandItem>
                                )
                            })}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    )
}
