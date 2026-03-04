"use client"

import React from "react"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DataSourceComparison } from "@/lib/comparison-data"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import { ScoreValue } from "@/lib/domain/comparison-values"
import {
    TrendingUp,
    Shield,
    Users,
    Zap,
    CheckCircle2,
    AlertCircle,
    Info,
    Lock,
    FileSearch,
    Sparkles
} from "lucide-react"

export type MetricType = "score" | "text" | "badge" | "custom"

export interface ComparisonMetric {
    label: string
    key: string
    type: MetricType
}

export interface ComparisonCategory {
    name: string
    icon: React.ComponentType<{ className?: string }>
    fields: ComparisonMetric[]
}

// --- Strategy Pattern for Rendering (SRP/OCP) ---

interface MetricRendererProps {
    value: string | number | string[]
    delay: number
}

const ScoreRenderer = ({ value, delay }: MetricRendererProps) => {
    const score = new ScoreValue(Number(value))
    const rating = score.getRating()

    return (
        <div className="space-y-2 px-4 w-full">
            <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
                <span>Score</span>
                <span className={cn(
                    rating === "High" ? "text-emerald-600" :
                        rating === "Medium" ? "text-blue-600" : "text-amber-600"
                )}>{score.getFormatted()}/100</span>
            </div>
            <div className="h-2.5 w-full bg-secondary/50 rounded-full overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${value}%` }}
                    transition={{ type: "spring", stiffness: 50, damping: 15, delay }}
                    className={cn(
                        "h-full rounded-full",
                        rating === "High" ? "bg-emerald-500" :
                            rating === "Medium" ? "bg-blue-500" :
                                "bg-amber-500"
                    )}
                />
            </div>
        </div>
    )
}

const TextRenderer = ({ value }: MetricRendererProps) => (
    <span className="text-foreground">{value}</span>
)

const BadgeRenderer = ({ value, fieldKey }: MetricRendererProps & { fieldKey: string }) => (
    <span className={cn(
        "transition-all duration-300",
        fieldKey === "tier" && value === "Gold" ? "text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 inline-block font-bold text-xs" :
            fieldKey === "trustScore" && Number(value) >= 95 ? "text-emerald-600 font-bold" : ""
    )}>
        {fieldKey === "projectsUsed" ? `${value}+` : value}
    </span>
)

type AnyRendererProps = MetricRendererProps & { fieldKey?: string }

const RENDERERS: Record<MetricType, React.ComponentType<AnyRendererProps>> = {
    score: ScoreRenderer,
    text: TextRenderer,
    badge: BadgeRenderer,
    custom: TextRenderer
}

// --- Sub-components (SRP) ---

function GridHeaderCell({ source }: { source: DataSourceComparison }) {
    return (
        <motion.div
            key={source.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            layout
            className="p-6 bg-muted/5 border-b border-l border-border flex flex-col items-center text-center gap-3"
        >
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/10 flex items-center justify-center text-primary font-bold text-xl mb-1 shadow-inner">
                {source.vendor.charAt(0)}
            </div>
            <h3 className="font-heading font-bold text-lg text-foreground line-clamp-1">{source.title}</h3>
            <Badge variant="secondary" className="bg-background/50">{source.vendor}</Badge>
        </motion.div>
    )
}

function GridCategoryHeader({ category, index }: { category: ComparisonCategory, index: number }) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: index * 0.1 }}
            className="col-span-full bg-muted/40 px-6 py-3 border-b border-t border-border mt-0 flex items-center gap-2 sticky left-0 z-10"
        >
            <category.icon className="h-4 w-4 text-primary" />
            <span className="text-xs font-bold uppercase tracking-widest text-foreground/80">{category.name}</span>
        </motion.div>
    )
}

// --- Main Grid implementation (OCP) ---

interface ComparisonGridProps {
    sources: DataSourceComparison[]
    useCase: string
    categories: ComparisonCategory[]
}

export function ComparisonGrid({ sources: initialSources, useCase, categories }: ComparisonGridProps) {
    const [sources, setSources] = useState(initialSources);
    const [isScoring, setIsScoring] = useState(false)
    const [lastScoredAt, setLastScoredAt] = useState<string | null>(null)

    const handleAgentScoring = async () => {
        setIsScoring(true)
        try {
            // Register the scoring trigger via VoltAgent client if needed
            // For now, we simulate the backend call to the governance-agent
            const response = await fetch('/api/agents/governance-agent', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: `Score sources for ${useCase} use case`,
                })
            })

            if (!response.ok) throw new Error('Agent failed')

            const result = await response.json()
            console.log("Agentic Score Result:", result)

            // Parse the agent response
            try {
                const parsed = JSON.parse(result.response);

                // Update the first source with the new scores for demo purposes
                // In a real scenario, we'd map this by source ID
                setSources(prev => {
                    const next = [...prev];
                    if (next.length > 0) {
                        next[0] = {
                            ...next[0],
                            scores: next[0].scores.map(s =>
                                s.useCase === useCase
                                    ? { ...s, overall: parsed.overall, completeness: parsed.completeness }
                                    : s
                            )
                        };
                    }
                    return next;
                });
            } catch (e) {
                console.error("Failed to parse agent response", e);
            }

            setLastScoredAt(new Date().toLocaleTimeString())
        } catch (error) {
            console.error("Scoring failed:", error)
        } finally {
            setIsScoring(false)
        }
    }

    if (sources.length === 0) return null

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-xl border border-border bg-card shadow-xl overflow-hidden backdrop-blur-sm"
        >
            <div className="grid overflow-x-auto" style={{ gridTemplateColumns: `260px repeat(${sources.length}, minmax(300px, 1fr))` }}>

                <div className="p-6 bg-muted/30 border-b border-border font-semibold uppercase tracking-wider text-xs text-muted-foreground flex flex-col justify-between items-start gap-4">
                    <span>Metric</span>
                    <Button
                        size="sm"
                        variant="ghost"
                        className={cn(
                            "h-7 px-2 text-[10px] gap-1.5 border border-primary/20",
                            isScoring && "animate-pulse border-primary"
                        )}
                        onClick={handleAgentScoring}
                        disabled={isScoring}
                    >
                        <Sparkles className={cn("h-3 w-3", isScoring ? "text-primary" : "text-muted-foreground")} />
                        {isScoring ? "Agent Running..." : "Agentic Scoring"}
                    </Button>
                </div>

                <AnimatePresence mode="popLayout">
                    {sources.map(source => <GridHeaderCell key={source.id} source={source} />)}
                </AnimatePresence>

                {categories.map((category, catIndex) => (
                    <div key={category.name} className="contents">
                        <GridCategoryHeader category={category} index={catIndex} />

                        {category.fields.map((field, fieldIndex) => (
                            <div key={field.label} className="contents group/row">
                                <div className="p-4 px-6 border-b border-border bg-card/50 text-sm font-medium text-muted-foreground group-hover/row:bg-primary/5 transition-colors flex items-center">
                                    {field.label}
                                </div>

                                {sources.map((source, srcIndex) => {
                                    const Renderer = RENDERERS[field.type] || TextRenderer

                                    // Extract value logic
                                    let rawValue: string | number | string[]
                                    if (field.type === "score") {
                                        const scoreObj = source.scores.find(s => s.useCase === useCase) || source.scores[0]
                                        rawValue = scoreObj[field.key as keyof typeof scoreObj] as number
                                    } else {
                                        rawValue = (source as Record<string, string | number | string[]>)[field.key]
                                    }

                                    return (
                                        <div key={`${source.id}-${field.key}`} className="p-4 border-b border-l border-border text-center text-sm font-medium text-foreground group-hover/row:bg-primary/5 transition-colors flex flex-col justify-center">
                                            <Renderer
                                                value={rawValue}
                                                delay={(catIndex * 0.1) + (fieldIndex * 0.05) + (srcIndex * 0.02)}
                                                fieldKey={field.key}
                                            />
                                        </div>
                                    )
                                })}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </motion.div>
    )
}
