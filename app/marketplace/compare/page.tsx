"use client"

import { useState } from "react"
import { ComparisonGrid } from "@/components/domain/marketplace/comparison-grid"
import { ComparisonHeader } from "@/components/domain/marketplace/comparison-header"
import { SourceSelector } from "@/components/domain/marketplace/source-selector"
import { COMPARISON_SOURCES } from "@/lib/comparison-data"
import { MARKETPLACE_COMPARISON_CONFIG } from "@/lib/marketplace/comparison-config"
import { useSourceSelection } from "@/lib/hooks/use-source-selection"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { FileDown, Sparkles } from "lucide-react"

/**
 * DataComparisonPage (DIP/SRP)
 * Orchestrates components by injecting dependencies (config, sources).
 */
export default function DataComparisonPage() {
    const [selectedUseCase, setSelectedUseCase] = useState("General")

    // Dependency Injection: Injecting sources into the hook
    const {
        selectedSourceIds,
        selectedSources,
        toggleSource
    } = useSourceSelection(COMPARISON_SOURCES)

    return (
        <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-background">
            <main className="flex-1 p-6 md:p-8 max-w-[1800px] mx-auto w-full space-y-8">

                <ComparisonHeader
                    selectedUseCase={selectedUseCase}
                    onUseCaseChange={setSelectedUseCase}
                />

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
                                    <Button variant="outline" className="shadow-sm gap-2">
                                        <FileDown className="h-4 w-4" />
                                        Export Comparison PDF
                                    </Button>
                                    <Button className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 gap-2">
                                        <Sparkles className="h-4 w-4" />
                                        Request Access for Selection
                                    </Button>
                                </div>
                            </motion.div>
                        </div>
                    </motion.section>
                </div>
            </main>
        </div>
    )
}
