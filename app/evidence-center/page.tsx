"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"


// UI Components
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/atomic/dialog"
import { StakeholderPortal } from "@/components/features/evidence-center/stakeholder-portal"
import { CausalInferenceEngine } from "@/components/features/evidence-center/causal-inference-engine"
import { ReportingHub } from "@/components/features/evidence-center/reporting-hub"
import { GovernanceCenter } from "@/components/features/evidence-center/governance-center"
import { GapHub } from "@/components/features/evidence-center/gap-hub"

// Refactored Components
import { EvidenceSidebar, TabId } from "@/components/features/evidence-center/evidence-sidebar"
import { StudyCanvas } from "@/components/features/evidence-center/study-canvas"
import { DataSandbox } from "@/components/features/evidence-center/data-sandbox"
import { EvidenceHubLandingV3 } from "@/components/features/evidence-center/EvidenceHubLandingV3"
import { DesignWizard } from "@/components/features/evidence-center/DesignWizard"
import { EvidenceAgentModal } from "@/components/features/evidence-center/EvidenceAgentModal"
import { IEPSynthesisView } from "@/components/features/evidence-center/IEPSynthesisView"
import { MedicalIntelligenceModal } from "@/components/features/evidence-center/MedicalIntelligenceModal"
import { StudyTemplatesModal } from "@/components/features/evidence-center/StudyTemplatesModal"
import { WorkbenchHeader } from "@/components/features/evidence-center/WorkbenchHeader"
import { WORKBENCH_TABS } from "@/components/features/evidence-center/constants"
import { RouteResilienceBoundary } from "@/components/layout/route-resilience-boundary"

// Refactored Hooks & Libs
import { useEvidenceFocus, useEvidenceAnalytics, calculateTTest } from "@helix/evidence-center"
import { useEvidencePortfolio } from "@/components/features/evidence-center/hooks/use-evidence-portfolio"
import { useToast } from "@/components/atomic/toast"

type WorkflowElement = "population" | "intervention" | "comparator" | "outcome"

export default function EvidenceCenterPage() {
    const { showToast } = useToast()
    const router = useRouter()
    const {
        stakeholderMode,
        config,
        isFocusModalOpen,
        setIsFocusModalOpen,
        handleStakeholderSelect
    } = useEvidenceFocus()

    const activeAnalytics = useEvidenceAnalytics()

    // Shared Focus (therapeutic area) + Product selection. Driven by the switcher
    // in the route layout; the same store backs the landing recents, so all
    // surfaces below read one live selection.
    const { selectedTA, selectedProduct } = useEvidencePortfolio()

    const searchParams = useSearchParams()
    const launchMode = searchParams.get('launch') === 'true'
    const [isEvidenceAgentOpen, setIsEvidenceAgentOpen] = useState(false)
    const [isIEPSynthesisOpen, setIsIEPSynthesisOpen] = useState(false)
    const [isMedicalIntelligenceOpen, setIsMedicalIntelligenceOpen] = useState(false)
    const [isStudyTemplatesOpen, setIsStudyTemplatesOpen] = useState(false)
    const initialTab = (searchParams.get('tab') as TabId) || "canvas"
    const [activeTab, setActiveTab] = useState<TabId>(initialTab)
    const [selectedDataset, setSelectedDataset] = useState<string | null>(null)

    // ─── Workbench State ───────────────────────────────────────────────
    const [activeWorkflowElement, setActiveWorkflowElement] = useState<WorkflowElement | null>(null)
    const [missionContext, setMissionContext] = useState<{
        objective: string;
        gap: string;
        hypothesis: string;
    } | null>(null)

    const [studyGrade, setStudyGrade] = useState<'exploratory' | 'regulatory' | null>(
        (searchParams.get('grade') as any) || null
    )
    const [feasibilityStatus, setFeasibilityStatus] = useState<'pending' | 'passed' | 'failed'>(
        (searchParams.get('feasibility') as any) || 'pending'
    )
    const [isProtocolLocked, setIsProtocolLocked] = useState(
        searchParams.get('locked') === 'true'
    )
    const [isDesignWizardOpen, setIsDesignWizardOpen] = useState(false)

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

    // Trigger feedback when launched from Protocol Engine (with PICO data)
    useEffect(() => {
        if (launchMode && pico.source) {
            setActiveTab("canvas")
            console.log("🚀 Evidence Center: Study Primed from Protocol Engine.")
        }
    }, [launchMode, pico.source])

    const statsResult = calculateTTest([12, 14, 15, 12, 13], [18, 20, 22, 19, 21])

    // ─── Handlers ──────────────────────────────────────────────────────
    const handleSelectTrack = (track: 'exploratory' | 'regulatory', context?: any) => {
        setStudyGrade(track)
        setMissionContext(context || null)
        setActiveTab("canvas")
        if (track === 'regulatory') {
            setFeasibilityStatus('pending')
            setIsProtocolLocked(false)
        } else {
            setFeasibilityStatus('passed')
            setIsProtocolLocked(true)
        }
        if (context?.hypothesis) {
            console.log("Hypothesis synced to Study Canvas:", context.hypothesis)
        }
    }

    const handleRunFeasibility = () => {
        setFeasibilityStatus('pending')
        setTimeout(() => { setFeasibilityStatus('passed') }, 2000)
    }

    const handleLockProtocol = () => {
        setIsProtocolLocked(true)
    }

    const handleInitiateStudy = (track: 'exploratory' | 'regulatory', context?: any) => {
        setIsDesignWizardOpen(false)
        router.push('/evidence-center?launch=true')
        handleSelectTrack(track, context)
    }

    const handleResumeStudy = (studyId?: string) => {
        if (studyId) {
            console.log("Resuming study:", studyId)
        }
        router.push('/evidence-center?launch=true')
    }

    useEffect(() => {
        const tab = searchParams.get('tab') as TabId
        if (tab && tab !== activeTab) {
            setActiveTab(tab)
        }
    }, [searchParams])

    const handleNavigate = (tab: string) => {
        // Quick-access cards navigate to real routes
        const routeMap: Record<string, string> = {
            studies: '/evidence-center/studies',
            cohorts: '/evidence-center/cohorts',
            variables: '/evidence-center/variables',
        }
        const route = routeMap[tab]
        if (route) {
            router.push(route)
        } else {
            // Fallback: enter workbench with specific tab
            router.push('/evidence-center?launch=true')
            setActiveTab(tab as TabId)
        }
    }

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
                showToast({
                    type: "success",
                    title: "Analytic Logic Generated",
                    description: "Bayesian IPTW framework applied to current cohort."
                })
            } else {
                throw new Error("Invalid response from logic terminal")
            }
        } catch (error: any) {
            console.error("Failed to generate analytic logic", error)
            showToast({
                type: "error",
                title: "Analytic Logic Failed",
                description: error.message || "Failed to reconcile evidence with clinical terminal."
            })
        }
    }

    // ─── Landing Page (elevated, no sidebar) ───────────────────────────
    if (!launchMode) {
        return (
            <RouteResilienceBoundary
                routeKey="evidence-center"
                routeFallbackTitle="Evidence Center"
                routeFallbackDescription="The Evidence Center shell caught a child failure and kept the route available. Re-open the workspace once the failing panel is resolved."
            >
            <div className="h-full w-full px-4 pb-5 pt-0 md:px-5">
                <motion.div
                    key="landing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full w-full"
                >
                    <EvidenceHubLandingV3 
                        onInitiateStudy={() => setIsDesignWizardOpen(true)}
                        onResumeStudy={handleResumeStudy}
                        onOpenEvidenceAgent={() => setIsEvidenceAgentOpen(true)}
                        onOpenIEPSynthesis={() => setIsIEPSynthesisOpen(true)}
                        onOpenMedicalIntelligence={() => setIsMedicalIntelligenceOpen(true)}
                        onOpenStudyTemplates={() => setIsStudyTemplatesOpen(true)}
                    />
                </motion.div>

                <EvidenceAgentModal
                    isOpen={isEvidenceAgentOpen}
                    onClose={() => setIsEvidenceAgentOpen(false)}
                    therapeuticArea={selectedTA}
                    product={selectedProduct}
                />

                <Dialog open={isIEPSynthesisOpen} onOpenChange={setIsIEPSynthesisOpen}>
                    <DialogContent className="max-w-7xl w-[95vw] h-[90vh] p-0 overflow-hidden border-border/40 glass-quartz">
                        <DialogTitle className="sr-only">IEP Synthesis View</DialogTitle>
                        <DialogDescription className="sr-only">
                            Detailed analysis of evidence gaps and strategic research proposals.
                        </DialogDescription>
                        <IEPSynthesisView 
                            onBack={() => setIsIEPSynthesisOpen(false)} 
                            therapeuticArea={selectedTA}
                            product={selectedProduct}
                        />
                    </DialogContent>
                </Dialog>

                <MedicalIntelligenceModal
                    isOpen={isMedicalIntelligenceOpen}
                    onClose={() => setIsMedicalIntelligenceOpen(false)}
                    therapeuticArea={selectedTA}
                    product={selectedProduct}
                />

                <StudyTemplatesModal
                    isOpen={isStudyTemplatesOpen}
                    onClose={() => setIsStudyTemplatesOpen(false)}
                />
                
                <DesignWizard 
                    isOpen={isDesignWizardOpen} 
                    onClose={() => setIsDesignWizardOpen(false)} 
                    onSelectTrack={handleInitiateStudy}
                />
            </div>
            </RouteResilienceBoundary>
        )
    }

    // ─── Workbench Mode (sidebar + content panels) ─────────────────────
    return (
        <RouteResilienceBoundary
            routeKey="evidence-center"
            routeFallbackTitle="Evidence Center"
            routeFallbackDescription="The Evidence Center workbench caught a child failure and preserved the route shell. Re-open the workspace once the failing panel is resolved."
        >
        <div className="flex flex-row h-full overflow-hidden bg-background text-foreground font-sans selection:bg-primary/20">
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
                onBackToPortfolio={() => router.push('/evidence-center')}
            />

            <div className="flex-1 min-w-0 flex flex-col h-full bg-slate-50/30">
                <WorkbenchHeader 
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    onBack={() => router.push('/evidence-center')}
                    strategyAlignment={68}
                    tabs={WORKBENCH_TABS}
                />
                
                <main className="flex-1 overflow-hidden" data-testid="evidence-center-root">
                    <div className="max-w-full mx-auto h-full">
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
                                    onRunFeasibility={handleRunFeasibility}
                                    missionContext={missionContext}
                                />
                            )}

                            {activeTab === "sandbox" && (
                                <DataSandbox
                                    key="sandbox"
                                    selectedDataset={selectedDataset}
                                    setSelectedDataset={setSelectedDataset}
                                    runSyntheaQuery={activeAnalytics.runSyntheaQuery}
                                    isExecuting={activeAnalytics.isExecuting}
                                    statsResult={statsResult}
                                    onReconcile={handleReconcile}
                                    generatedSql={activeAnalytics.generatedSql}
                                    onTranslate={() => activeAnalytics.translatePicoToSql(pico)}
                                    studyGrade={studyGrade}
                                    feasibilityStatus={feasibilityStatus}
                                    isProtocolLocked={isProtocolLocked}
                                    onLockProtocol={handleLockProtocol}
                                    onRunFeasibility={handleRunFeasibility}
                                />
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
                                                    showToast({
                                                        type: "success",
                                                        title: "Report Draft Compiled",
                                                        description: "FDA-ICH-E3 narrative synthesized from analysis results."
                                                    })
                                                } else {
                                                    throw new Error("Failed to synthesize report sections")
                                                }
                                            } catch (error: any) {
                                                console.error("Failed to generate CSR", error)
                                                showToast({
                                                    type: "error",
                                                    title: "Report Synthesis Failed",
                                                    description: error.message || "Failed to generate Clinical Study Report draft."
                                                })
                                            }
                                        }} 
                                        stakeholderMode={stakeholderMode}
                                        config={config}
                                    />
                                </motion.div>
                            )}
                            
                            {activeTab === "gaps" && (
                                <motion.div key="gaps" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}>
                                    <GapHub 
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

            <DesignWizard 
                isOpen={isDesignWizardOpen} 
                onClose={() => setIsDesignWizardOpen(false)} 
                onSelectTrack={handleInitiateStudy}
            />
        </div>
        </RouteResilienceBoundary>
    )
}
