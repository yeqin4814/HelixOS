"use client"

import { useState } from "react"
import { Search, Info } from "lucide-react"
import { Badge } from "@/components/atomic/badge"
import { Checkbox } from "@/components/atomic/checkbox"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { cn } from "@/lib/utils"
import { DataSourceComparison } from "@/lib/data/comparison-data"
import { motion } from "framer-motion"

interface SourceSelectorProps {
    allSources: DataSourceComparison[]
    selectedIds: string[]
    onToggle: (id: string) => void
}

export function SourceSelector({ allSources, selectedIds, onToggle }: SourceSelectorProps) {
    const [searchTerm, setSearchTerm] = useState("")

    const filteredSources = allSources.filter(source =>
        source.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        source.vendor.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="rounded-lg border border-border bg-card shadow-sm overflow-hidden flex flex-col h-[calc(100vh-280px)] sticky top-6"
        >
            <div className="p-5 border-b border-border bg-muted/20 space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="font-heading font-semibold text-sm uppercase tracking-wider text-foreground">
                        Available Sources
                    </h3>
                    <Badge variant={selectedIds.length === 3 ? "default" : "secondary"} className="font-mono text-[10px] transition-colors">
                        {selectedIds.length}/3 Selected
                    </Badge>
                </div>

                <div className="relative group">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <input
                        placeholder="Find source…"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-muted-foreground/50"
                    />
                </div>
            </div>

            <ScrollArea className="flex-1 p-2">
                <div className="space-y-1 p-1">
                    {filteredSources.map((source) => {
                        const isSelected = selectedIds.includes(source.id)
                        return (
                            <motion.div
                                key={source.id}
                                layout
                                initial={false}
                                animate={{
                                    backgroundColor: isSelected ? "hsl(var(--primary) / 0.08)" : "transparent",
                                    borderColor: isSelected ? "hsl(var(--primary) / 0.3)" : "transparent"
                                }}
                                className={cn(
                                    "flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer group hover:bg-muted/50",
                                    !isSelected && "border-transparent hover:border-border/50"
                                )}
                                onClick={() => onToggle(source.id)}
                            >
                                <Checkbox
                                    checked={isSelected}
                                    className="border-muted-foreground/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary transition-all"
                                    onCheckedChange={() => onToggle(source.id)}
                                />
                                <div className="flex-1 overflow-hidden">
                                    <p className={cn(
                                        "text-sm font-semibold truncate transition-colors",
                                        isSelected ? "text-primary" : "text-foreground group-hover:text-foreground/80"
                                    )}>
                                        {source.title}
                                    </p>
                                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                                        {source.vendor}
                                    </p>
                                </div>
                                {source.rank <= 3 && (
                                    <Badge variant="outline" className="text-[9px] h-5 px-1.5 bg-warning/10 text-amber-600 border-warning/20 font-mono">
                                        #{source.rank}
                                    </Badge>
                                )}
                            </motion.div>
                        )
                    })}
                </div>
            </ScrollArea>

            <div className="p-4 border-t border-border bg-muted/20">
                <div className="flex items-start gap-3 text-xs text-muted-foreground p-3 rounded-lg bg-background/50 border border-border/50">
                    <Info className="h-4 w-4 text-primary/70 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">Select up to 3 sources to compare features, coverage, and fit-for-purpose scores side-by-side.</span>
                </div>
            </div>
        </motion.div>
    )
}
