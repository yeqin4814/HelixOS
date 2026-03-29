"use client"

import React from "react"
import { ArrowLeft, Binary, Sparkles, Search, ArrowUpRight, Users, Pill, GitCompare, Activity } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"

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
        isLoading
    } = props

    return (
        <div className="h-full relative overflow-hidden bg-[#0A0B10]">
             {/* Global Noise/Grain Overlay */}
             <div className="absolute inset-0 opacity-10 pointer-events-none z-[100]" style={{ backgroundImage: 'url("https://grains.helix.io/noise.png")' }} />
             
            <AnimatePresence mode="wait">
                {isLogicTerminalOpen && logicBundle ? (
                    <motion.div
                        key="logic-terminal"
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="absolute inset-0 z-50 bg-[#0A0B10]/95 backdrop-blur-3xl"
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
                                    className="h-14 w-14 p-0 rounded-3xl hover:bg-white/5 border border-white/[0.05] shadow-2xl transition-all hover:scale-105 active:scale-95"
                                >
                                    <ArrowLeft className="h-6 w-6 text-white/60" />
                                </Button>
                                <div>
                                    <h2 className="text-3xl font-black tracking-tight text-white capitalize italic">Designing {activeWorkflowElement}</h2>
                                    <p className="text-[10px] text-[#00F2FF]/40 uppercase tracking-[0.3em] font-black mt-2">Target Trial Emulation • ICH-E9(R1)</p>
                                </div>
                            </div>
                            
                            <Button 
                                onClick={() => onLogicTerminalOpen?.(activeWorkflowElement)}
                                variant="outline" 
                                className="h-14 px-8 rounded-3xl font-black text-[10px] uppercase tracking-[0.2em] gap-4 border-[#00F2FF]/20 text-[#00F2FF]/60 bg-[#00F2FF]/5 hover:bg-[#00F2FF]/10 hover:text-[#00F2FF] shadow-[0_0_20px_rgba(0,242,255,0.05)] transition-all"
                            >
                                <Binary className="h-5 w-5" />
                                Logic Library
                            </Button>
                        </div>

                        <div className="flex-1 grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-8 min-h-0">
                             <div className="rounded-[3rem] border border-white/[0.05] bg-white/[0.01] shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col relative group backdrop-blur-md">
                                <div className="absolute inset-0 bg-gradient-to-br from-[#00F2FF]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none" />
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
                        className="h-full flex flex-col p-8 space-y-10 relative z-10"
                    >
                        <StudyHeader 
                            stakeholderMode={stakeholderMode}
                            study={study}
                            config={config}
                            pico={pico}
                            protocols={protocols}
                            onImport={handleImport}
                        />

                        <ScrollArea className="flex-1 px-1">
                            <div className="grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-10 items-start pb-10">
                                <div className="space-y-10">
                                    {/* Phase Stepper Suitte */}
                                    <div className="rounded-[2.5rem] bg-white/[0.02] border border-white/[0.05] p-8 shadow-2xl backdrop-blur-3xl overflow-hidden relative">
                                        <div className="absolute top-0 right-0 h-40 w-40 bg-[#00F2FF]/5 blur-[80px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                                        <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar items-center">
                                            {STUDY_STAGES.filter(s => ['intake', 'feasibility', 'analytic_design', 'reporting'].includes(s.id)).map((st) => (
                                                <PhaseCard 
                                                    key={st.id}
                                                    title={st.title} 
                                                    active={study?.stage === st.id} 
                                                    onClick={() => handleAdvance(st.id)}
                                                    locked={study?.gateChecks[st.id]?.lockedReason !== null}
                                                    lockedReason={study?.gateChecks[st.id]?.lockedReason || undefined}
                                                />
                                            ))}
                                            <div className="h-10 w-px bg-white/5 mx-4 shrink-0" />
                                            <div className="flex flex-col gap-1 pr-4 shrink-0">
                                                <span className="text-[8px] font-black uppercase tracking-[0.3em] text-white/20 italic">Global Sync</span>
                                                <span className="text-[10px] font-mono text-[#00F2FF]/60 uppercase tracking-widest">{isAdvancing ? 'Orchestrating...' : 'Cloud Verified'}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* PICO Grid Workspace */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                        <PicoCard
                                            icon={Users}
                                            title="Population"
                                            color="blue-600"
                                            description={pico?.population || "Cohort Extraction"}
                                            onClick={() => setActiveWorkflowElement("population")}
                                            status={study?.gateChecks.intake?.completedChecks.includes('pico') ? 'cleared' : (pico?.population ? 'in_progress' : 'not_started')}
                                            className="rounded-[2.5rem] bg-white/[0.02] border-white/[0.05] hover:border-[#00F2FF]/30 transition-all p-8 group overflow-hidden"
                                        />
                                        <PicoCard
                                            icon={Pill}
                                            title="Intervention"
                                            color="rose-600"
                                            description={pico?.intervention || "Primed Protocol"}
                                            onClick={() => setActiveWorkflowElement("intervention")}
                                            status={study?.gateChecks.intake?.completedChecks.includes('pico') ? 'cleared' : (pico?.intervention ? 'in_progress' : 'not_started')}
                                            className="rounded-[2.5rem] bg-white/[0.02] border-white/[0.05] hover:border-[#F43F5E]/30 transition-all p-8 group overflow-hidden"
                                        />
                                        <PicoCard
                                            icon={GitCompare}
                                            title="Comparator"
                                            color="amber-600"
                                            description={pico?.comparator || "Reference Arm"}
                                            onClick={() => setActiveWorkflowElement("comparator")}
                                            status={study?.gateChecks.intake?.completedChecks.includes('pico') ? 'cleared' : (pico?.comparator ? 'in_progress' : 'not_started')}
                                            className="rounded-[2.5rem] bg-white/[0.02] border-white/[0.05] hover:border-[#F59E0B]/30 transition-all p-8 group overflow-hidden"
                                        />
                                        <PicoCard
                                            icon={Activity}
                                            title="Outcome"
                                            color="emerald-600"
                                            description={pico?.outcome || "Synthesis Target"}
                                            onClick={() => setActiveWorkflowElement("outcome")}
                                            status={study?.gateChecks.intake?.completedChecks.includes('pico') ? 'cleared' : (pico?.outcome ? 'in_progress' : 'not_started')}
                                            className="rounded-[2.5rem] bg-white/[0.02] border-white/[0.05] hover:border-[#10B981]/30 transition-all p-8 group overflow-hidden"
                                        />
                                    </div>
                                    
                                    {/* Interactive Action Hub */}
                                    <div className="rounded-[3rem] bg-gradient-to-br from-[#00F2FF]/20 to-transparent p-[2px] shadow-2xl overflow-hidden group">
                                        <div className="bg-[#0A0B10]/80 rounded-[2.9rem] p-10 flex flex-col lg:flex-row items-center justify-between gap-10 backdrop-blur-3xl transition-all group-hover:bg-[#0A0B10]/60">
                                            <div className="flex gap-8 items-center">
                                                <div className="h-20 w-20 bg-[#00F2FF]/10 rounded-[2rem] flex items-center justify-center border border-[#00F2FF]/20 relative overflow-hidden group/icon">
                                                    <div className="absolute inset-0 bg-[#00F2FF]/5 animate-pulse opacity-0 group-hover:opacity-100 transition-opacity" />
                                                    <Sparkles className="h-10 w-10 text-[#00F2FF] z-10" />
                                                </div>
                                                <div>
                                                    <h3 className="text-2xl font-black italic tracking-tight text-white uppercase italic">Inference Engine Primed</h3>
                                                    <p className="text-[10px] text-[#00F2FF]/40 uppercase tracking-[0.3em] font-black mt-2 italic">{study?.artifacts?.length || 0} Validated PICO Components Mapped</p>
                                                </div>
                                            </div>
                                            <div className="flex flex-col sm:flex-row gap-6 shrink-0">
                                                <Button 
                                                    onClick={onTranslate}
                                                    className="h-16 px-10 rounded-2xl bg-[#00F2FF] text-[#0A0B10] font-black uppercase tracking-[0.1em] italic text-xs hover:bg-[#00F2FF]/90 hover:scale-[1.05] active:scale-95 transition-all shadow-[0_0_30px_rgba(0,242,255,0.3)] flex items-center gap-4"
                                                >
                                                    Emulate Target Trial
                                                    <Sparkles className="h-5 w-5" />
                                                </Button>
                                                <Button 
                                                    onClick={() => setShowCertificate(true)}
                                                    className="h-16 px-10 rounded-2xl bg-white/[0.05] border border-white/[0.1] text-white/60 font-black uppercase tracking-[0.1em] italic text-xs hover:bg-white/[0.1] hover:text-white transition-all flex items-center gap-4"
                                                    disabled={study?.stage === 'intake'}
                                                >
                                                    Digital Certificate
                                                    <ArrowUpRight className="h-5 w-5 opacity-40" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="sticky top-0 space-y-8">
                                    <HelixCoPilot 
                                        phase={study?.stage || "Phase 01"} 
                                        pico={pico || {}} 
                                        visible={sidebarVisible}
                                        onToggleVisibility={() => setSidebarVisible(false)}
                                        className="rounded-[2.5rem] border-white/[0.05]"
                                    />
                                    
                                    {!sidebarVisible && (
                                        <div className="flex justify-end p-4">
                                             <Button 
                                                variant="ghost" 
                                                onClick={() => setSidebarVisible(true)}
                                                className="h-16 w-16 bg-[#00F2FF]/10 text-[#00F2FF] rounded-[2rem] hover:bg-[#00F2FF]/20 border border-[#00F2FF]/20 shadow-2xl"
                                            >
                                                <Sparkles className="h-6 w-6" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </ScrollArea>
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
        </div>
    )
}
