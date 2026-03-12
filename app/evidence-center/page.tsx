"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

// UI Components
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { StakeholderPortal } from "@/components/domain/evidence-center"
import { TemplateGallery } from "@/components/domain/evidence-center/study-templates"
import { GapHub } from "@/components/domain/evidence-center/gap-hub"
import { CausalInferenceEngine } from "@/components/domain/evidence-center/causal-inference-engine"
import { PopulationStudyWorkflow } from "@/components/domain/evidence-center/population-study-workflow"
import { LogicTerminal } from "@/components/domain/evidence-center/logic-terminal"
import { ReportingHub } from "@/components/domain/evidence-center/reporting-hub"

// Refactored Components
import { EvidenceSidebar, TabId } from "@/components/domain/evidence-center/evidence-sidebar"
import { EvidenceChat } from "@/components/domain/evidence-center/evidence-chat"
import { StudyCanvas } from "@/components/domain/evidence-center/study-canvas"
import { DataSandbox } from "@/components/domain/evidence-center/data-sandbox"

// Refactored Hooks & Libs
import { useEvidenceFocus } from "@/lib/hooks/use-evidence-focus"
import { useEvidenceAnalytics } from "@/lib/hooks/use-evidence-analytics"
import { calculateTTest } from "@/lib/evidence-center/stats-library"
import { generateAnalyticLogic } from "@/lib/evidence-center/logic-generator"
import { generateCSRDraft } from "@/lib/agents/reporting-agent"

type WorkflowElement = "population" | "intervention" | "comparator" | "outcome"

export default function EvidenceCenterPage() {
    const router = useRouter()
    const {
        stakeholderMode,
        config,
        isFocusModalOpen,
        setIsFocusModalOpen,
        handleStakeholderSelect,
        chat
    } = useEvidenceFocus()

    const {
        isExecuting,
        queryResult,
        queryError,
        isLogicTerminalOpen,
        setIsLogicTerminalOpen,
        activeLogicBundle,
        setActiveLogicBundle,
        csrDraft,
        setCsrDraft,
        runSyntheaQuery
    } = useEvidenceAnalytics()

    const [activeTab, setActiveTab] = useState<TabId>("canvas")
    const [selectedDataset, setSelectedDataset] = useState<string | null>(null)
    const [activeWorkflowElement, setActiveWorkflowElement] = useState<WorkflowElement | null>(null)

    // Performance: Statistical analysis
    const statsResult = calculateTTest([12, 14, 15, 12, 13], [18, 20, 22, 19, 21])

    const handleReconcile = () => {
        const bundle = generateAnalyticLogic("EVD-001", "Daratumumab Comparative Effectiveness")
        setActiveLogicBundle(bundle)
        setIsLogicTerminalOpen(true)
    }

    return (
        <div className="flex h-full bg-background overflow-hidden text-foreground font-sans">
            <Dialog open={isFocusModalOpen} onOpenChange={setIsFocusModalOpen}>
                <DialogContent className="w-[96vw] max-w-6xl max-h-[90vh] border-border bg-background p-0 overflow-hidden shadow-2xl flex flex-col">
                    <DialogTitle className="sr-only">Select Research Objective</DialogTitle>
                    <DialogDescription className="sr-only">
                        Choose a focus for the Evidence Center workbench.
                    </DialogDescription>
                    <div className="flex-1 overflow-y-auto p-12">
                        <StakeholderPortal onSelect={handleStakeholderSelect} />
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={activeWorkflowElement !== null} onOpenChange={(open) => !open && setActiveWorkflowElement(null)}>
                <DialogContent className="w-[96vw] max-w-6xl h-[85vh] max-h-[800px] border-border bg-background p-0 overflow-hidden shadow-2xl !flex !flex-col !gap-0 outline-none">
                    <DialogTitle className="sr-only">Study Design Workflow</DialogTitle>
                    <DialogDescription className="sr-only">Multi-step PICO study design.</DialogDescription>
                    {activeWorkflowElement && (
                        <PopulationStudyWorkflow
                            stakeholderMode={stakeholderMode}
                            element={activeWorkflowElement}
                            onClose={(savedStudyId) => {
                                setActiveWorkflowElement(null)
                                if (savedStudyId) {
                                    router.push(`/evidence-center/studies?highlight=${encodeURIComponent(savedStudyId)}`)
                                }
                            }}
                        />
                    )}
                </DialogContent>
            </Dialog>

            <Dialog open={isLogicTerminalOpen} onOpenChange={(open) => !open && setIsLogicTerminalOpen(false)}>
                <DialogContent className="w-[98vw] max-w-[1400px] h-[90vh] border-border bg-background p-0 overflow-hidden rounded-[2rem] shadow-2xl">
                    <DialogTitle className="sr-only">Logic Terminal</DialogTitle>
                    <DialogDescription className="sr-only">Reconcile primary R logic against Python validation.</DialogDescription>
                    {activeLogicBundle && (
                        <LogicTerminal
                            studyId={activeLogicBundle.studyId}
                            studyName="Comparative Effectiveness: Daratumumab vs SoC"
                            primaryScript={activeLogicBundle.primary}
                            validationScript={activeLogicBundle.validation}
                            discrepancies={activeLogicBundle.discrepancies}
                            onExecute={() => {
                                setIsLogicTerminalOpen(false)
                                setActiveTab("causal")
                            }}
                            onCancel={() => setIsLogicTerminalOpen(false)}
                        />
                    )}
                </DialogContent>
            </Dialog>

            <EvidenceSidebar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                stakeholderConfig={config}
                onSwitchFocus={() => setIsFocusModalOpen(true)}
            />

            <div className="flex-1 flex flex-col relative bg-background">
                <main className="flex-1 overflow-auto px-4 sm:px-6 lg:px-8 pt-4 pb-10">
                    <div className="max-w-full mx-auto h-full space-y-6">
                        <AnimatePresence mode="wait">
                            {activeTab === "canvas" && (
                                <StudyCanvas
                                    key="canvas"
                                    stakeholderMode={stakeholderMode}
                                    config={config}
                                    setActiveWorkflowElement={setActiveWorkflowElement}
                                />
                            )}

                            {activeTab === "sandbox" && (
                                <DataSandbox
                                    key="sandbox"
                                    selectedDataset={selectedDataset}
                                    setSelectedDataset={setSelectedDataset}
                                    runSyntheaQuery={runSyntheaQuery}
                                    isExecuting={isExecuting}
                                    queryResult={queryResult}
                                    queryError={queryError}
                                    statsResult={statsResult}
                                    onReconcile={handleReconcile}
                                    stakeholderMode={stakeholderMode}
                                    config={config}
                                />
                            )}

                            {activeTab === "templates" && (
                                <motion.div
                                    key="templates"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="space-y-6"
                                >
                                    <section className="space-y-6">
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-2">
                                                <div className={cn("px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
                                                    stakeholderMode === 'regulator' ? "bg-indigo-100 text-indigo-700 border border-indigo-200" :
                                                        stakeholderMode === 'payer' ? "bg-emerald-100 text-emerald-700 border border-emerald-200" :
                                                            stakeholderMode === 'hcp' ? "bg-violet-100 text-violet-700 border border-violet-200" :
                                                                "bg-muted text-muted-foreground border border-border"
                                                )}>
                                                    {config.objectiveTitle}
                                                </div>
                                            </div>
                                            <h2 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
                                                Protocol <span className="text-muted-foreground/40 font-medium">Library</span>
                                            </h2>
                                            <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed italic border-l-2 border-primary/20 pl-4 py-1">Standardized protocol templates and statistical analysis plan frameworks aligned with global regulatory standards.</p>
                                        </div>
                                        <div className="flex items-center justify-between pt-4">
                                            <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 italic">Statistical Analysis Plans (SAP)</h3>
                                        </div>
                                        <TemplateGallery type="sap" onSelect={(id) => console.log("Selected SAP:", id)} />
                                    </section>
                                    <section className="space-y-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <h2 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 italic">Publication Output Templates</h2>
                                        </div>
                                        <TemplateGallery type="publication" onSelect={(id) => console.log("Selected Pub:", id)} />
                                    </section>
                                </motion.div>
                            )}

                            {activeTab === "gaps" && (
                                <motion.div key="gaps" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}>
                                    <GapHub stakeholderMode={stakeholderMode} config={config} />
                                </motion.div>
                            )}

                            {activeTab === "causal" && (
                                <motion.div key="causal" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}>
                                    <CausalInferenceEngine 
                                        onGenerateReport={() => {
                                            const draft = generateCSRDraft("EVD-001", "Daratumumab Comparative Effectiveness", { hr: 0.72, pValue: "< 0.001" })
                                            setCsrDraft(draft)
                                            setActiveTab("reporting")
                                        }} 
                                        stakeholderMode={stakeholderMode}
                                        config={config}
                                    />
                                </motion.div>
                            )}

                            {activeTab === "reporting" && (
                                <motion.div key="reporting" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}>
                                    <div className="h-[calc(100vh-140px)]">
                                        <ReportingHub
                                            report={csrDraft || generateCSRDraft("EVD-001", "Daratumumab Study", { hr: 0.72, pValue: "< 0.001" })}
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

            <EvidenceChat
                history={chat.history}
                input={chat.input}
                setInput={chat.setInput}
                onSend={() => chat.send(chat.input)}
            />
        </div>
    )
}
