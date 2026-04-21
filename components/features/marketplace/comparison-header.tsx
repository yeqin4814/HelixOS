"use client"

import { motion } from "framer-motion"
import { Layers } from "lucide-react"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/atomic/select"
import { COMPARISON_USE_CASES } from "@/lib/data/comparison-data"

interface ComparisonHeaderProps {
    selectedUseCase: string
    onUseCaseChange: (value: string) => void
}

export function ComparisonHeader({ selectedUseCase, onUseCaseChange }: ComparisonHeaderProps) {
    return (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border/50">
            <div className="space-y-2">
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest"
                >
                    <Layers className="h-4 w-4" />
                    Marketplace Insights
                </motion.div>
                <motion.h1
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-3xl md:text-4xl font-heading font-bold text-foreground tracking-tight"
                >
                    Data Source Comparison
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-muted-foreground text-lg max-w-2xl leading-relaxed"
                >
                    Evaluate and compare top data sources to find the perfect fit for your specific research use case.
                </motion.p>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="flex flex-col gap-3 min-w-[280px]"
            >
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">
                    Select Use Case Profile
                </label>
                <Select value={selectedUseCase} onValueChange={onUseCaseChange}>
                    <SelectTrigger className="h-12 border-primary/20 bg-card/50 backdrop-blur-sm shadow-sm text-base font-medium ring-offset-background focus:ring-2 focus:ring-primary/20 hover:border-primary/50 transition-colors">
                        <SelectValue placeholder="Select use case" />
                    </SelectTrigger>
                    <SelectContent>
                        {COMPARISON_USE_CASES.map(uc => (
                            <SelectItem key={uc} value={uc} className="cursor-pointer">
                                {uc}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </motion.div>
        </div>
    )
}
