"use client"

import React, { useState, useEffect } from "react"
import { Search, Filter, Plus, LayoutGrid, List } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { motion } from "framer-motion"
import { StudyCard } from "./study-card"
import { fetchSavedWorkflowStudiesAsync, SavedWorkflowStudy } from "@/lib/evidence-center/workflow-studies"

export function StudyLibrary() {
    const [studies, setStudies] = useState<SavedWorkflowStudy[]>([])
    const [searchQuery, setSearchQuery] = useState("")
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        async function load() {
            const data = await fetchSavedWorkflowStudiesAsync()
            setStudies(data)
            setIsLoading(false)
        }
        load()
    }, [])

    const filteredStudies = studies.filter(s => 
        s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.population.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="space-y-8 max-w-7xl mx-auto pb-20">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <h1 className="text-4xl font-black text-foreground tracking-tighter uppercase italic leading-none">
                        Evidence Studies
                    </h1>
                    <p className="text-muted-foreground font-medium max-w-2xl">
                        Comprehensive catalog of RWE protocols and emulated studies across the organization.
                        Manage, review, and track the lifecycle of evidence generation.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" size="lg" className="rounded-2xl border-2 font-bold px-6">
                        <Filter className="h-4 w-4 mr-2" />
                        Refine
                    </Button>
                    <Button size="lg" className="rounded-2xl font-bold px-6 shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90">
                        <Plus className="h-5 w-5 mr-2" />
                        New Study
                    </Button>
                </div>
            </div>

            {/* Search & Sort */}
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-card/50 backdrop-blur-md p-4 rounded-3xl border border-border shadow-sm">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/50" />
                    <Input 
                        placeholder="Search protocols, populations, or objectives..."
                        className="pl-12 h-14 bg-transparent border-none text-lg font-medium focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/30 rounded-2xl"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="h-10 w-[1px] bg-border hidden sm:block" />
                <div className="flex items-center gap-1 bg-muted/30 p-1.5 rounded-2xl">
                    <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl bg-card shadow-sm">
                        <LayoutGrid className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-muted-foreground/40 hover:text-foreground">
                        <List className="h-5 w-5" />
                    </Button>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                    { label: "Total Active", value: studies.length, color: "text-blue-600" },
                    { label: "Peer Review", value: "8", color: "text-amber-600" },
                    { label: "CSR Locked", value: "24", color: "text-emerald-600" },
                    { label: "Data Quality", value: "98.2%", color: "text-indigo-600" }
                ].map((stat, i) => (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        key={stat.label} 
                        className="p-4 rounded-3xl bg-card/30 border border-border backdrop-blur-sm"
                    >
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{stat.label}</p>
                        <p className={`text-2xl font-black tracking-tighter mt-1 ${stat.color}`}>{stat.value}</p>
                    </motion.div>
                ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 gap-4">
                {isLoading ? (
                    <div className="h-40 flex items-center justify-center text-muted-foreground font-black uppercase tracking-widest animate-pulse">
                        Synchronizing Study Registry...
                    </div>
                ) : filteredStudies.length > 0 ? (
                    filteredStudies.map((s, i) => (
                        <StudyCard 
                            key={s.id}
                            title={s.title}
                            status={s.status === "draft" ? "draft" : "active"}
                            phase={s.phase.replace("Protocol Design - ", "")}
                            updated={new Date(s.updatedAt).toLocaleDateString()}
                            standards={["OMOP v5.4", "SDTM"]}
                        />
                    ))
                ) : (
                    <div className="h-60 rounded-[3rem] border border-dashed border-border flex flex-col items-center justify-center text-center p-8 bg-muted/10">
                        <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                            <Plus className="h-8 w-8 text-muted-foreground/30" />
                        </div>
                        <h3 className="text-xl font-black text-foreground uppercase tracking-tight italic">No Matching Studies</h3>
                        <p className="text-muted-foreground mt-2 max-w-sm">
                            Try refining your search or create a new study from the workbench.
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}
