"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { BookOpen } from "lucide-react"

// UI Components
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/atomic/dialog"
import { StakeholderPortal } from "@/components/features/evidence-center/stakeholder-portal"
import { PageHeader } from "@/components/atomic/page-header"
import { TemplateGallery } from "@/components/features/evidence-center/study-templates"
import { EvidenceStrategyHub } from "@/components/features/evidence-center/EvidenceStrategyHub"
import { CausalInferenceEngine } from "@/components/features/evidence-center/causal-inference-engine"
import { PopulationStudyWorkflow } from "@/components/features/evidence-center/population-study-workflow"
import { LogicTerminal } from "@/components/features/evidence-center/logic-terminal"
import { ReportingHub } from "@/components/features/evidence-center/reporting-hub"
import { GovernanceCenter } from "@/components/features/evidence-center/governance-center"

// Refactored Components
import { EvidenceSidebar, TabId } from "@/components/features/evidence-center/evidence-sidebar"
import { StudyCanvas } from "@/components/features/evidence-center/study-canvas"
import { DataSandbox } from "@/components/features/evidence-center/data-sandbox"
import { EvidenceToolkit } from "@/components/features/evidence-center/evidence-toolkit"

// Refactored Hooks & Libs
import { useEvidenceFocus } from "@/lib/hooks/use-evidence-focus"
import { useEvidenceAnalytics } from "@/lib/hooks/use-evidence-analytics"
import { calculateTTest } from "@/lib/evidence-center/stats-library"
import { generateAnalyticLogic } from "@/lib/evidence-center/logic-generator"
// generateCSRDraft is now server-only and should be accessed via API or Server Actions

type WorkflowElement = "population" | "intervention" | "comparator" | "outcome"

export default function EvidenceCenterPage() {
    const router = useRouter()
    const {
        stakeholderMode,
        config,
        isFocusModalOpen,
        setIsFocusModalOpen,
        handleStakeholderSelect
    } = useEvidenceFocus()

    const activeAnalytics = useEvidenceAnalytics()
 
    const searchParams = useSearchParams()
    const launchMode = searchParams.get('launch') === 'true'

    const [activeTab, setActiveTab] = useState<TabId>("desk")
    const [selectedDataset, setSelectedDataset] = useState<string | null>(null)
    const [activeWorkflowElement, setActiveWorkflowElement] = useState<WorkflowElement | null>(null)

    // Governance State
    const [studyGrade, setStudyGrade] = useState<'exploratory' | 'regulatory' | null>(
        (searchParams.get('grade') as any) || null
    )
    const [feasibilityStatus, setFeasibilityStatus] = useState<'pending' | 'passed' | 'failed'>(
        (searchParams.get('feasibility') as any) || 'pending'
    )
    const [isProtocolLocked, setIsProtocolLocked] = useState(
        searchParams.get('locked') === 'true'
    )

    const handleSelectTrack = (track: 'exploratory' | 'regulatory') => {
        setStudyGrade(track)
        setActiveTab("canvas")
        // Default regulatory to pending feasibility
        if (track === 'regulatory') {
            setFeasibilityStatus('pending')
            setIsProtocolLocked(false)
        }
    }

    // Trigger feedback when launched from Protocol Engine
    useEffect(() => {
        if (launchMode) {
            setActiveTab("canvas")
            // Optionally add a toast or log here
            console.log("🚀 Evidence Center: Study Primed from Protocol Engine.")
        }
    }, [launchMode])

    // Centralize PICO state
    const [pico, setPico] = useState({
        population: searchParams.get('population') || 'Adult population with target condition',
        intervention: searchParams.get('intervention') || 'Experimental Drug/Therapy',
        comparator: searchParams.get('comparator') || 'Standard of Care',
        outcome: searchParams.get('outcome') || 'Primary Endpoint (e.g., Overall Survival)',
        source: searchParams.get('source') || null,
    })

    useEffect(() => {
        const p = searchParams.get('population')
        const i = searchParams.get('intervention')
        const c = searchParams.get('comparator')
        const o = searchParams.get('outcome')
        if (p || i || c || o) {
            setPico(prev => ({
                ...prev,
                population: p || prev.population,
                intervention: i || prev.intervention,
                comparator: c || prev.comparator,
                outcome: o || prev.outcome,
                source: searchParams.get('source') || prev.source
            }))
        }
    }, [searchParams])

    // Performance: Statistical analysis
    const statsResult = calculateTTest([12, 14, 15, 12, 13], [18, 20, 22, 19, 21])

    const handleReconcile = async () => {
        activeAnalytics.setIsLogicTerminalOpen(true)
        try {
            const res = await fetch('/api/evidence/analytics/logic', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    studyId: "EVD-001", 
                    studyName: "Daratumumab Comparative Effectiveness",
                    method: "iptw"
                })
            })
            const data = await res.json()
            if (data.primary) {
                activeAnalytics.setActiveLogicBundle(data)
            }
        } catch (error) {
            console.error("Failed to generate analytic logic", error)
        }
    }


    return (
        <div className="flex flex-row h-screen overflow-hidden bg-background text-foreground font-sans selection:bg-primary/20">
            <Dialog open={isFocusModalOpen} onOpenChange={setIsFocusModalOpen}>
                <DialogContent className="w-[96vw] max-w-6xl max-h-[90vh] border-border bg-background/95 backdrop-blur-3xl p-0 overflow-hidden shadow-2xl flex flex-col">
                    <DialogTitle className="sr-only">Select Research Objective</DialogTitle>
                    <DialogDescription className="sr-only">
                        Choose a focus for the Evidence Center workbench.
                    </DialogDescription>
                    <div className="flex-1 overflow-y-auto p-12">
                        <StakeholderPortal onSelect={handleStakeholderSelect} />
                    </div>
                </DialogContent>
            </Dialog>

            <EvidenceSidebar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                stakeholderConfig={config}
                onSwitchFocus={() => setIsFocusModalOpen(true)}
            />


            <div className="flex-1 flex flex-col h-full bg-muted/30">
                <main className="flex-1 overflow-hidden" data-testid="evidence-center-root">
                    <div className="max-w-full mx-auto h-full space-y-8">
                        <AnimatePresence mode="wait">
                            {activeTab === "canvas" && (
                                <StudyCanvas
                                    key="canvas"
                                    stakeholderMode={stakeholderMode}
                                    config={config}
                                    activeWorkflowElement={activeWorkflowElement}
                                    setActiveWorkflowElement={setActiveWorkflowElement}
                                    setActiveTab={(tab: string) => setActiveTab(tab as TabId)}
                                    pico={pico}
                                     setPico={(p) => setPico(p as any)}
                                    onTranslate={() => activeAnalytics.translatePicoToSql(pico)}
                                    isLogicTerminalOpen={activeAnalytics.isLogicTerminalOpen}
                                    onCloseLogicTerminal={() => activeAnalytics.setIsLogicTerminalOpen(false)}
                                    logicBundle={activeAnalytics.activeLogicBundle}
                                    onLogicTerminalOpen={(el) => {
                                        setActiveWorkflowElement(el)
                                        activeAnalytics.setIsLogicTerminalOpen(true)
                                    }}
                                    studyGrade={studyGrade}
                                    feasibilityStatus={feasibilityStatus}
                                    onRunFeasibility={() => setFeasibilityStatus('passed')}
                                />
                            )}

                            {activeTab === "sandbox" && (
                                <DataSandbox
                                    key="sandbox"
                                    selectedDataset={selectedDataset}
                                    setSelectedDataset={setSelectedDataset}
                                    runSyntheaQuery={activeAnalytics.runSyntheaQuery}
                                    isExecuting={activeAnalytics.isExecuting}
                                    queryResult={activeAnalytics.queryResult}
                                    queryError={activeAnalytics.queryError}
                                    statsResult={statsResult}
                                    onReconcile={handleReconcile}
                                    stakeholderMode={stakeholderMode}
                                    config={config}
                                    pico={pico}
                                    generatedSql={activeAnalytics.generatedSql}
                                    setQuery={activeAnalytics.setGeneratedSql}
                                    onTranslate={() => activeAnalytics.translatePicoToSql(pico)}
                                    studyGrade={studyGrade}
                                    feasibilityStatus={feasibilityStatus}
                                    isProtocolLocked={isProtocolLocked}
                                    onLockProtocol={() => setIsProtocolLocked(true)}
                                />
                            )}

                            {activeTab === "desk" && (
                                <motion.div key="desk" initial={{ opacity: 0, scale: 0.98, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98, y: -10 }}>
                                    <EvidenceStrategyHub 
                                        stakeholderMode={stakeholderMode} 
                                        config={config} 
                                        onSelectTrack={handleSelectTrack}
                                    />
                                </motion.div>
                            )}

                            {activeTab === "causal" && (
                                <motion.div key="causal" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}>
                                    <CausalInferenceEngine 
                                        onGenerateReport={async () => {
                                            try {
                                                const res = await fetch('/api/evidence/reporting/csr', {
                                                    method: 'POST',
                                                    headers: { 'Content-Type': 'application/json' },
                                                    body: JSON.stringify({ 
                                                        studyId: "EVD-001", 
                                                        studyTitle: "Daratumumab Comparative Effectiveness",
                                                        analysisSummary: "HR 0.72, p < 0.001, balanced cohorts via IPTW."
                                                    })
                                                })
                                                const draft = await res.json()
                                                if (draft.sections) {
                                                    activeAnalytics.setCsrDraft(draft)
                                                    setActiveTab("reporting")
                                                }
                                            } catch (error) {
                                                console.error("Failed to generate CSR", error)
                                            }
                                        }} 
                                        stakeholderMode={stakeholderMode}
                                        config={config}
                                    />

                                </motion.div>
                            )}

                            {activeTab === "governance" && (
                                <motion.div key="governance" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}>
                                    <GovernanceCenter 
                                        stakeholderMode={stakeholderMode}
                                        config={config}
                                    />
                                </motion.div>
                            )}

                            {activeTab === "reporting" && (
                                <motion.div key="reporting" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}>
                                    <div className="h-[calc(100vh-140px)]">
                                        <ReportingHub
                                            report={activeAnalytics.csrDraft || { 
                                                studyId: "EVD-001", 
                                                studyTitle: "Daratumumab Study", 
                                                abstract: "Pending analytical completion...",
                                                sections: [],
                                                complianceScore: 0
                                            }}
                                            onDownload={() => alert("Regulatory Package Compiled Successfully.")}
                                            stakeholderMode={stakeholderMode}
                                            config={config}
                                        />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </main>
            </div>
        </div>
    )
}
