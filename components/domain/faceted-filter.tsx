"use client"

import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"

interface FilterOption {
    label: string
    value: string
    count?: number
}

interface FacetedFilterProps {
    title: string
    options: FilterOption[]
}

export function FacetedFilter({ title, options }: FacetedFilterProps) {
    return (
        <div className="space-y-3">
            <h4 className="text-sm font-medium text-foreground">{title}</h4>
            <div className="space-y-2">
                {options.map((option) => (
                    <div key={option.value} className="flex items-center space-x-2">
                        <Checkbox id={`${title}-${option.value}`} />
                        <label
                            htmlFor={`${title}-${option.value}`}
                            className="flex flex-1 cursor-pointer items-center justify-between text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 group"
                        >
                            <span className="text-muted-foreground group-hover:text-foreground transition-colors">{option.label}</span>
                            {option.count && (
                                <Badge variant="secondary" className="h-5 px-1.5 text-[10px] rounded-sm text-muted-foreground">
                                    {option.count}
                                </Badge>
                            )}
                        </label>
                    </div>
                ))}
            </div>
        </div>
    )
}
