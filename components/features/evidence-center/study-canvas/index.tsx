"use client"

import React from "react"
import { ArrowLeft, Binary, Sparkles, Search, ArrowUpRight, Users, Pill, GitCompare, Activity, ShieldCheck, FlaskConical, CheckCircle2, RefreshCw } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { ScrollArea } from "@/components/atomic/scroll-area"

// Modular Suite - Todd (Architect) & Ollie (UI)
import { PhaseCard } from "./components/phase-card"
import { StudyHeader } from "./components/header"
import { useStudyCanvas } from "./hooks/use-study-canvas"
import { STUDY_STAGES, StudyCanvasProps } from "./types"

// Shared Components - Rob (Dev)
import { PicoCard } from "../pico-card"
import { FeasibilityCertificate } from "../feasibility-certificate"
import { HelixCoPilot } from "../helix-co-pilot"
import { PopulationStudyWorkflow } from "../population-study-workflow"
import { LogicTerminal } from "../logic-terminal"
import { GateReadinessReport } from "../gate-readiness-report"
import { IntelligenceBridge } from "../IntelligenceBridge"
import { toast } from "sonner"

export function StudyCanvas(props: StudyCanvasProps) {
    const {
        protocols,
        showCertificate,
        setShowCertificate,
        readinessReport,
        setReadinessReport,
        sidebarVisible,
        setSidebarVisible,
        isAdvancing,
        certificateData,
        handleImport,
        handleAdvance,
        handlePushback
    } = useStudyCanvas(props)

    const [isIntelligenceBridgeOpen, setIsIntelligenceBridgeOpen] = React.useState(false)

    const handleImportConcept = (concept: { title: string; content: string; type: string }) => {
        if (concept.type === 'concept' || concept.type === 'evidence') {
            // Smartly assign to PICO or Hypothesis based on content
            if (concept.title.toLowerCase().includes('population') || concept.content.toLowerCase().includes('cohort')) {
                props.setPico({ ...props.pico, population: concept.title })
                toast.success("Imported to Population")
            } else if (concept.title.toLowerCase().includes('outcome') || concept.content.toLowerCase().includes('endpoint')) {
                props.setPico({ ...props.pico, outcome: concept.title })
                toast.success("Imported to Outcome")
            } else {
                // Default to updating mission hypothesis if it's a concept
                console.log("Importing to Hypothesis:", concept.title)
                toast.success("Imported to Study Design")
            }
        }
        setIsIntelligenceBridgeOpen(false)
    }

    const {
        stakeholderMode,
        config,
        activeWorkflowElement,
        setActiveWorkflowElement,
        pico,
        onTranslate,
        isLogicTerminalOpen,
        onCloseLogicTerminal,
        logicBundle,
        onLogicTerminalOpen,
        study,
        refresh,
        setActiveTab,
        isLoading,
        studyGrade,
        feasibilityStatus,
        onRunFeasibility,
        missionContext
    } = props

    return (
        <div className="h-full relative overflow-hidden bg-background transition-colors duration-500">
             {/* Global Noise/Grain Overlay */}
             <div className="absolute inset-0 opacity-[0.03] dark:opacity-10 pointer-events-none z-[100]" style={{ backgroundImage: 'url("https://grains.helix.io/noise.png")' }} />
             
            <AnimatePresence mode="wait">
                {isLogicTerminalOpen && logicBundle ? (
                    <motion.div
                        key="logic-terminal"
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="absolute inset-0 z-50 bg-background/95 backdrop-blur-3xl"
                    >
                        <LogicTerminal
                            {...logicBundle}
                            onExecute={() => onCloseLogicTerminal?.()}
                            onCancel={() => onCloseLogicTerminal?.()}
                        />
                    </motion.div>
                ) : activeWorkflowElement ? (
                    <motion.div
                        key="workflow"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="p-8 h-full flex flex-col space-y-8 overflow-hidden relative z-10"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-6">
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    onClick={() => setActiveWorkflowElement(null)}
                                    className="h-14 w-14 p-0 rounded-3xl hover:bg-muted border border-border shadow-2xl transition-all hover:scale-105 active:scale-95"
                                >
                                    <ArrowLeft className="h-6 w-6 text-muted-foreground" />
                                </Button>
                                <div>
                                    <h2 className="text-3xl font-black tracking-tight text-foreground capitalize">Designing {activeWorkflowElement}</h2>
                                    <p className="text-[10px] text-primary/60 uppercase tracking-[0.3em] font-black mt-2">Target Trial Emulation • ICH-E9(R1)</p>
                                </div>
                            </div>
                            
                            <Button 
                                onClick={() => onLogicTerminalOpen?.(activeWorkflowElement)}
                                variant="outline" 
                                className="h-14 px-8 rounded-3xl font-black text-[10px] uppercase tracking-[0.2em] gap-4 border-primary/20 text-primary bg-primary/5 hover:bg-primary/10 hover:text-primary shadow-[0_0_20px_rgba(4,96,169,0.05)] transition-all"
                            >
                                <Binary className="h-5 w-5" />
                                Logic Library
                            </Button>
                        </div>

                        <div className="flex-1 grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-8 min-h-0">
                             <div className="rounded-[3rem] border border-border bg-card/40 shadow-[0_0_50px_rgba(0,0,0,0.05)] dark:shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col relative group backdrop-blur-md">
                                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none" />
                                <div className="flex-1 overflow-y-auto">
                                    <PopulationStudyWorkflow
                                        stakeholderMode={stakeholderMode}
                                        element={activeWorkflowElement}
                                        onClose={(savedId) => {
                                            setActiveWorkflowElement(null);
                                            if (refresh) refresh();
                                            if (savedId && typeof window !== 'undefined') {
                                                const params = new URLSearchParams(window.location.search);
                                                if (params.get('studyId') !== savedId) {
                                                    params.set('studyId', savedId);
                                                    window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
                                                }
                                            }
                                        }}
                                        studyId={study?.id}
                                    />
                                </div>
                             </div>
                             
                            <HelixCoPilot 
                                phase={study?.stage || "Phase 01"} 
                                pico={pico || {}} 
                                visible={sidebarVisible}
                                onToggleVisibility={() => setSidebarVisible(false)}
                                onOpenIntelligence={() => setIsIntelligenceBridgeOpen(true)}
                                className="h-full rounded-[3rem]"
                            />
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="canvas-overview"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="h-full flex flex-col p-6 space-y-6 relative z-10"
                    >
                        {/* 1. Integrated Header Suite */}
                        <div className="flex flex-col space-y-6">
                            <div className="flex items-center justify-between">
                                <StudyHeader 
                                    stakeholderMode={stakeholderMode}
                                    study={study}
                                    config={config}
                                    pico={pico}
                                    protocols={protocols}
                                    onImport={handleImport}
                                    onOpenIntelligence={() => setIsIntelligenceBridgeOpen(true)}
                                />
                                <div className="flex gap-3">
                                    {studyGrade && (
                                        <Badge variant="outline" className={cn(
                                            "h-12 px-6 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] gap-3 border shadow-sm",
                                            studyGrade === 'regulatory' ? "border-primary/20 bg-primary/5 text-primary" : "border-emerald-500/20 bg-emerald-500/5 text-emerald-500"
                                        )}>
                                            {studyGrade === 'regulatory' ? <ShieldCheck className="w-4 h-4" /> : <FlaskConical className="w-4 h-4" />}
                                            {studyGrade === 'regulatory' ? 'Evidence Studio' : 'Discovery Lab'}
                                        </Badge>
                                    )}
                                    {studyGrade === 'regulatory' && (
                                        <Badge variant="outline" className={cn(
                                            "h-12 px-6 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] gap-3 border shadow-sm",
                                            feasibilityStatus === 'passed' ? "border-success/20 bg-success/5 text-success" : "border-amber-500/20 bg-amber-500/5 text-amber-500"
                                        )}>
                                            {feasibilityStatus === 'passed' ? <CheckCircle2 className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
                                            Feasibility: {feasibilityStatus}
                                        </Badge>
                                    )}
                                </div>
                            </div>
                            
                            {/* Sub-Header Phase Stepper (More Subtle) */}
                            <div className="flex items-center justify-between px-2">
                                <div className="flex gap-2 items-center">
                                    {STUDY_STAGES.filter(s => ['intake', 'feasibility', 'analytic_design', 'reporting'].includes(s.id)).map((st) => (
                                        <button
                                            key={st.id}
                                            onClick={() => handleAdvance(st.id)}
                                            className={cn(
                                                "px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all border",
                                                study?.stage === st.id 
                                                    ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20 scale-105" 
                                                    : "bg-card text-muted-foreground border-border hover:bg-muted hover:text-foreground shadow-sm"
                                            )}
                                        >
                                            {st.title}
                                        </button>
                                    ))}
                                </div>
                                <div className="flex items-center gap-3 bg-card px-4 py-1.5 rounded-full border border-border shadow-sm">
                                    <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", isAdvancing ? "bg-amber-400" : "bg-success")} />
                                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                                        {isAdvancing ? 'SYNCING...' : 'CLOUD VERIFIED'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* 2. Mission Context Header (Persistent alignment) */}
                        {missionContext && (
                            <motion.div 
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="p-6 rounded-[2rem] bg-primary/5 border border-primary/10 flex items-center gap-8 shadow-sm"
                            >
                                <div className="flex-1 space-y-1">
                                    <div className="flex items-center gap-2">
                                        <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest bg-primary/10 border-primary/20 text-primary">Mission Objective: {missionContext.objective}</Badge>
                                        <div className="h-3 w-px bg-primary/20" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-primary/60">Strategic Gap Refinement</span>
                                    </div>
                                    <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">"{missionContext.gap}"</h3>
                                </div>
                                <div className="h-10 w-px bg-primary/10" />
                                <div className="flex-[1.5] space-y-1">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-500/80 flex items-center gap-2">
                                        <Sparkles className="w-3 h-3" /> Agentic Hypothesis
                                    </span>
                                    <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400 leading-tight italic">
                                        "{missionContext.hypothesis}"
                                    </p>
                                </div>
                            </motion.div>
                        )}

                        {/* 3. Main Command Layout */}
                        <div className="flex-1 grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6 min-h-0">
                            {/* Left Column: PICO Command Center */}
                            <div className="flex flex-col space-y-6 min-h-0">
                                <div className="flex-1 grid grid-cols-2 gap-4">
                                    <PicoCard
                                        icon={Users}
                                        title="Population"
                                        color="blue-600"
                                        description={pico?.population || "Cohort Extraction"}
                                        onClick={() => setActiveWorkflowElement("population")}
                                        status={study?.gateChecks.intake?.completedChecks.includes('pico') ? 'cleared' : (pico?.population ? 'in_progress' : 'not_started')}
                                        className="h-full"
                                    />
                                    <PicoCard
                                        icon={Pill}
                                        title="Intervention"
                                        color="rose-600"
                                        description={pico?.intervention || "Primed Protocol"}
                                        onClick={() => setActiveWorkflowElement("intervention")}
                                        status={study?.gateChecks.intake?.completedChecks.includes('pico') ? 'cleared' : (pico?.intervention ? 'in_progress' : 'not_started')}
                                        className="h-full"
                                    />
                                    <PicoCard
                                        icon={GitCompare}
                                        title="Comparator"
                                        color="amber-600"
                                        description={pico?.comparator || "Reference Arm"}
                                        onClick={() => setActiveWorkflowElement("comparator")}
                                        status={study?.gateChecks.intake?.completedChecks.includes('pico') ? 'cleared' : (pico?.comparator ? 'in_progress' : 'not_started')}
                                        className="h-full"
                                    />
                                    <PicoCard
                                        icon={Activity}
                                        title="Outcome"
                                        color="emerald-600"
                                        description={pico?.outcome || "Synthesis Target"}
                                        onClick={() => setActiveWorkflowElement("outcome")}
                                        status={study?.gateChecks.intake?.completedChecks.includes('pico') ? 'cleared' : (pico?.outcome ? 'in_progress' : 'not_started')}
                                        className="h-full"
                                    />
                                </div>

                                {/* 3. Sticky Action Command HUD */}
                                <div className="rounded-[2.5rem] bg-gradient-to-r from-primary/10 via-muted to-transparent border border-border p-6 flex items-center justify-between backdrop-blur-3xl shadow-xl dark:shadow-2xl overflow-hidden relative group">
                                    <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
                                    <div className="flex gap-6 items-center">
                                        <div className="h-12 w-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 shadow-inner">
                                            <Sparkles className="h-6 w-6 text-primary" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-black tracking-tight text-foreground uppercase">Inference Engine Primed</h3>
                                            <p className="text-[9px] text-primary/60 uppercase tracking-[0.2em] font-black mt-1">Ready for Target Trial Emulation</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <Button 
                                            onClick={studyGrade === 'regulatory' && feasibilityStatus === 'pending' ? onRunFeasibility : onTranslate}
                                            disabled={feasibilityStatus === 'pending'}
                                            className="h-12 px-6 rounded-xl bg-primary text-primary-foreground font-black uppercase tracking-widest text-[10px] hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20 flex items-center gap-2"
                                        >
                                            {feasibilityStatus === 'pending' ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                                            {feasibilityStatus === 'pending' 
                                                ? 'Checking Feasibility...' 
                                                : ((studyGrade === 'regulatory' && (feasibilityStatus as string) === 'pending') ? 'Execute Feasibility' : 'Emulate Trial')}
                                        </Button>
                                        <Button 
                                            onClick={() => setShowCertificate(true)}
                                            variant="outline"
                                            className="h-12 px-6 rounded-xl border-border bg-card text-muted-foreground font-black uppercase tracking-widest text-[10px] hover:bg-muted hover:text-foreground transition-all disabled:opacity-30 shadow-sm"
                                            disabled={study?.stage === 'intake'}
                                        >
                                            Certificate
                                            <ArrowUpRight className="h-4 w-4 opacity-40 ml-2" />
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Intelligent Sidekick */}
                            <div className="h-full min-h-0 flex flex-col">
                                <HelixCoPilot 
                                    phase={study?.stage || "Phase 01"} 
                                    pico={pico || {}} 
                                    visible={sidebarVisible}
                                    onToggleVisibility={() => setSidebarVisible(!sidebarVisible)}
                                    onOpenIntelligence={() => setIsIntelligenceBridgeOpen(true)}
                                    className="flex-1 rounded-[3rem] border-border bg-card backdrop-blur-3xl shadow-xl dark:shadow-2xl"
                                />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            
            {/* Enterprise Gate Overlays */}
            <AnimatePresence>
                {showCertificate && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[200] p-12 bg-[#0A0B10]/80 backdrop-blur-2xl flex items-center justify-center overflow-hidden"
                    >
                        <motion.div
                            initial={{ scale: 1.1, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="w-full h-full max-w-7xl relative"
                        >
                            <FeasibilityCertificate 
                                data={certificateData} 
                                onClose={() => setShowCertificate(false)} 
                                onConfirm={async () => {
                                    await handleAdvance("analytic_design");
                                    setShowCertificate(false);
                                }}
                            />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {readinessReport && (
                <GateReadinessReport
                    isOpen={readinessReport.isOpen}
                    onClose={() => setReadinessReport(null)}
                    missing={readinessReport.missing}
                    currentStage={study?.stage || "intake"}
                    nextStage={readinessReport.nextStage}
                    onAssist={(artifact: string) => {
                        console.log("Assisting with", artifact)
                        // Trigger AI-driven artifact generation
                    }}
                />
            )}

            <IntelligenceBridge 
                isOpen={isIntelligenceBridgeOpen}
                onClose={() => setIsIntelligenceBridgeOpen(false)}
                onImportConcept={handleImportConcept}
            />
        </div>
    )
}
