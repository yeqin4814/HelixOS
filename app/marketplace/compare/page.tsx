"use client"

import { useState, useEffect } from "react"
import { ComparisonGrid } from "@/components/features/marketplace/comparison-grid"
import { SourceSelector } from "@/components/features/marketplace/source-selector"
import { COMPARISON_SOURCES, COMPARISON_USE_CASES } from "@/lib/data/comparison-data"
import { MARKETPLACE_COMPARISON_CONFIG } from "@/lib/marketplace/comparison-config"
import { useSourceSelection } from "@/lib/hooks/use-source-selection"
import { Button } from "@/components/atomic/button"
import { motion } from "framer-motion"
import { FileDown, Sparkles, Layers } from "lucide-react"
import { ComparisonSourceSchema } from "@/lib/validations/marketplace"
import { PageHeader } from "@/components/atomic/page-header"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/atomic/select"

/**
 * DataComparisonPage (DIP/SRP)
 * Orchestrates components by injecting dependencies (config, sources).
 */
export default function DataComparisonPage() {
    const feedback = useFeedback()
    const [selectedUseCase, setSelectedUseCase] = useState("General")
    const [isDataValid, setIsDataValid] = useState(true)

    // Hardening: Proactive Validation of Comparison Sources
    useEffect(() => {
        try {
            COMPARISON_SOURCES.forEach(source => ComparisonSourceSchema.parse(source))
            console.log("[HARDENING] Comparison Sources Validated")
        } catch (error) {
            console.error("[HARDENING] Comparison Source Validation Failed:", error)
            setIsDataValid(false)
        }
    }, [])

    const {
        selectedSourceIds,
        selectedSources,
        toggleSource
    } = useSourceSelection(COMPARISON_SOURCES)

    if (!isDataValid) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] p-8">
                <div className="max-w-md w-full p-8 bg-background border border-destructive/20 rounded-lg shadow-2xl text-center space-y-4">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-destructive/10 text-destructive mb-2">
                        <Sparkles className="h-6 w-6" />
                    </div>
                    <h2 className="text-xl font-bold tracking-tight">Configuration Error</h2>
                    <p className="text-muted-foreground text-sm">
                        The data comparison service is currently unavailable due to a configuration mismatch. Our team has been notified.
                    </p>
                    <Button onClick={() => window.location.reload()} variant="outline" className="w-full">
                        Retry Connection
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col pt-4 w-full bg-background">
            <main className="flex-1 w-full space-y-8">

                <PageHeader
                    title="Data Source Comparison"
                    description="Evaluate and compare top data sources to find the perfect fit for your specific research use case."
                    icon={Layers}
                >
                    <div className="flex flex-col gap-1.5 min-w-[240px]">
                        <Select value={selectedUseCase} onValueChange={setSelectedUseCase}>
                            <SelectTrigger className="h-10 bg-muted/40 border-border/50">
                                <SelectValue placeholder="Select use case" />
                            </SelectTrigger>
                            <SelectContent>
                                {COMPARISON_USE_CASES.map(uc => (
                                    <SelectItem key={uc} value={uc} className="cursor-pointer text-xs">
                                        {uc}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </PageHeader>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                    <aside className="lg:col-span-3">
                        <SourceSelector
                            allSources={COMPARISON_SOURCES}
                            selectedIds={selectedSourceIds}
                            onToggle={toggleSource}
                        />
                    </aside>

                    <motion.section
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="lg:col-span-9 space-y-8"
                    >
                        {/* Dependency Inversion: Injecting categories from global config */}
                        <ComparisonGrid
                            sources={selectedSources}
                            useCase={selectedUseCase}
                            categories={MARKETPLACE_COMPARISON_CONFIG}
                        />

                        <div className="flex justify-center pt-8 pb-12 w-full">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.8 }}
                                className="inline-flex flex-col items-center gap-6 text-center max-w-lg"
                            >
                                <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent w-full" />
                                <p className="text-sm text-muted-foreground italic leading-relaxed">
                                    &quot;Fit-for-Purpose&quot; scores are dynamically calculated by the Governance AI Agent based on metadata completeness, historical validation samples, and coverage analysis.
                                </p>
                                <div className="flex gap-4">
                                    <Button variant="outline" className="shadow-sm gap-2" onClick={() => feedback.setLoading("Generating comparison PDF...")}>
                                        <FileDown className="h-4 w-4" />
                                        Export Comparison PDF
                                    </Button>
                                    <Button className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 gap-2" onClick={() => feedback.setSuccess("Your request for the selected sources has been submitted.")}>
                                        <Sparkles className="h-4 w-4" />
                                        Request Access for Selection
                                    </Button>
                                    <InlineStatus feedback={feedback.feedback} />
                                </div>
                            </motion.div>
                        </div>
                    </motion.section>
                </div>
            </main>
        </div>
    )
}
