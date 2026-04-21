"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
    Hash, 
    Search, 
    Filter, 
    Plus, 
    MoreHorizontal, 
    ArrowUpRight,
    Binary,
    Database,
    Clock,
    Shield,
    Tag,
    Share2,
    CheckCircle2
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"

interface Variable {
    id: string
    name: string
    description: string
    type: "Comorbidity" | "Clinical Lab" | "Derived Metric" | "Demographic"
    source: string
    lastUpdated: string
    status: "Standardized" | "Draft" | "Validated"
    domain: string
    isOmop?: boolean
}

const MOCK_VARIABLES: Variable[] = [
    {
        id: "V-001",
        name: "CCI Score (Modified Charlson)",
        description: "Standardized comorbidity index based on 17 chronic diseases weighted for mortality risk.",
        type: "Comorbidity",
        source: "Algorithm",
        lastUpdated: "2026-03-15",
        status: "Standardized",
        domain: "General",
        isOmop: true
    },
    {
        id: "V-002",
        name: "HbA1c Lab (Last Value)",
        description: "Retrieves the most recent Hemoglobin A1c measurement within the baseline window.",
        type: "Clinical Lab",
        source: "FHIR",
        lastUpdated: "2026-03-20",
        status: "Validated",
        domain: "Endocrinology",
        isOmop: true
    },
    {
        id: "V-003",
        name: "Prior Treatment Duration",
        description: "Calculated time since first exposure to any relevant therapy class before index date.",
        type: "Derived Metric",
        source: "Computed",
        lastUpdated: "2026-03-22",
        status: "Draft",
        domain: "Methodology"
    },
    {
        id: "V-004",
        name: "eGFR (Cockcroft-Gault)",
        description: "Estimated Glomerular Filtration Rate derived from creatinine, age, and weight.",
        type: "Clinical Lab",
        source: "Algorithm",
        lastUpdated: "2026-03-10",
        status: "Standardized",
        domain: "Renal",
        isOmop: true
    }
]

export function VariableLibrary() {
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedVariable, setSelectedVariable] = useState<Variable | null>(null)

    const filteredVariables = MOCK_VARIABLES.filter(v => 
        v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.description.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="flex flex-col h-full space-y-6">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-foreground uppercase tracking-tight italic">Variable Library</h1>
                    <p className="text-sm text-muted-foreground font-medium italic mt-1">Validated definitions and phenotypes for study endpoints.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" size="sm" className="h-9 px-4 rounded-xl border-border bg-background hover:bg-muted/50 transition-all shadow-sm">
                        <Share2 className="h-4 w-4 mr-2" />
                        Export Library
                    </Button>
                    <Button size="sm" className="h-9 px-4 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-md shadow-primary/20">
                        <Plus className="h-4 w-4 mr-2" />
                        Define Variable
                    </Button>
                </div>
            </div>

            {/* Search & Filter Bar */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                    placeholder="Search variables by name, definition, or type..." 
                    className="pl-11 h-12 bg-white/50 backdrop-blur-sm border-border/50 rounded-2xl focus-visible:ring-primary/20 shadow-inner"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {/* Grid Area */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
                <AnimatePresence mode="popLayout">
                    {filteredVariables.map((variable, index) => (
                        <motion.div
                            key={variable.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2, delay: index * 0.05 }}
                            layout
                        >
                            <VariableCard variable={variable} onClick={() => setSelectedVariable(variable)} />
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    )
}

function VariableCard({ variable, onClick }: { variable: Variable, onClick: () => void }) {
    return (
        <div 
            onClick={onClick}
            className="group relative bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl p-6 hover:shadow-xl hover:border-primary/30 transition-all cursor-pointer overflow-hidden shadow-sm flex flex-col h-full"
        >
            {/* Status Badge */}
            <div className="flex items-center justify-between mb-4 shrink-0">
                <Badge variant="outline" className={cn(
                    "rounded-full px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest border-transparent",
                    variable.status === "Standardized" ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" :
                    variable.status === "Validated" ? "bg-success/10 text-emerald-600 dark:text-emerald-400" :
                    "bg-muted text-muted-foreground"
                )}>
                    {variable.status === "Standardized" && <Shield className="h-3 w-3 mr-1" />}
                    {variable.status}
                </Badge>
                {variable.isOmop && (
                    <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800 text-[8px] font-black uppercase tracking-tight gap-1 px-1.5 py-0">
                        <CheckCircle2 className="h-2 w-2" /> OMOP Endorsed
                    </Badge>
                )}
            </div>

            {/* Content */}
            <div className="flex-1 space-y-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <div className="h-8 w-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary border border-primary/10 transition-colors group-hover:bg-primary/10">
                            <Hash className="h-4 w-4" />
                        </div>
                        <h3 className="text-sm font-black text-foreground uppercase tracking-tight italic group-hover:text-primary transition-colors">{variable.name}</h3>
                    </div>
                    <p className="text-xs text-muted-foreground font-medium line-clamp-3 italic leading-relaxed pt-2">
                        {variable.description}
                    </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                    <Badge variant="secondary" className="text-[9px] font-bold tracking-wider uppercase bg-muted/50 border-none px-2 py-0.5">
                        <Tag className="h-2.5 w-2.5 mr-1" />
                        {variable.type}
                    </Badge>
                    <Badge variant="outline" className="text-[9px] font-bold tracking-wider uppercase border-border/50 px-2 py-0.5">
                        <Database className="h-2.5 w-2.5 mr-1" />
                        {variable.source}
                    </Badge>
                </div>
            </div>

            <div className="flex items-center justify-between pt-6 mt-auto border-t border-border/50 opacity-80 group-hover:opacity-100 transition-opacity">
                <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-bold italic">
                    <Clock className="h-3 w-3" />
                    Updated {variable.lastUpdated}
                </div>
                <div className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest">
                    {variable.domain}
                </div>
            </div>

            {/* Hover Accent */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary/20 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
        </div>
    )
}
