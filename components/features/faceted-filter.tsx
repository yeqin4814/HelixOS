"use client"

import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"

interface FilterOption {
    label: string
    value: string
    count?: number
}

interface FacetedFilterProps {
    title: string
    options: FilterOption[]
    selectedValues: string[]
    onSelect: (values: string[]) => void
}

export function FacetedFilter({ title, options, selectedValues, onSelect }: FacetedFilterProps) {
    const handleToggle = (value: string) => {
        if (selectedValues.includes(value)) {
            onSelect(selectedValues.filter(v => v !== value))
        } else {
            onSelect([...selectedValues, value])
        }
    }
    return (
        <div className="space-y-3">
            <h4 className="text-[11px] font-bold text-muted-foreground/60 uppercase tracking-widest">{title}</h4>
            <div className="space-y-1.5">
                {options.map((option) => (
                    <button
                        key={option.value}
                        onClick={() => handleToggle(option.value)}
                        aria-pressed={selectedValues.includes(option.value)}
                        className={cn(
                            "flex w-full items-center justify-between group py-1 px-2 rounded-lg transition-all",
                            selectedValues.includes(option.value)
                                ? "bg-primary/10 text-primary font-bold shadow-sm"
                                : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                        )}
                    >
                        <div className="flex items-center gap-2.5">
                            <div className={cn(
                                "h-1.5 w-1.5 rounded-full transition-all",
                                selectedValues.includes(option.value) ? "bg-primary scale-125 glow-primary" : "bg-border group-hover:bg-muted-foreground"
                            )} />
                            <span className="text-xs">{option.label}</span>
                        </div>
                        {option.count != null && (
                            <span className="text-[9px] font-mono bg-muted/50 px-1.5 py-0.5 rounded border border-border/50">
                                {option.count}
                            </span>
                        )}
                    </button>
                ))}
            </div>
        </div>
    )
}
