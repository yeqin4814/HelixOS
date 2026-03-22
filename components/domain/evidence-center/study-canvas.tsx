"use client"

import React from "react"
import { Users, Pill, GitCompare, Activity, ArrowUpRight, Binary, LayoutDashboard, Search, Import, Sparkles, ShoppingBag, ArrowLeft, MoreVertical, Database } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/ui/page-header"
import { StakeholderType, PicoElement, PICO } from "@/lib/evidence-center/types"
import { useProtocolStore, ProtocolState } from "@/lib/stores/protocol-store"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// Import local components directly to avoid circular dependency
import { PicoCard } from "./pico-card"
import { FeasibilityCertificate } from "./feasibility-certificate"
import { AttritionVisualizer } from "./attrition-visualizer"
import { HelixCoPilot } from "./helix-co-pilot"
import { PopulationStudyWorkflow } from "./population-study-workflow"
import { LogicTerminal } from "./logic-terminal"

interface StudyCanvasProps {
    stakeholderMode: StakeholderType
    config: any
    activeWorkflowElement: PicoElement | null
    setActiveWorkflowElement: (element: PicoElement | null) => void
    setActiveTab?: (tab: string) => void
    pico: PICO
    setPico: (pico: PICO) => void
    onTranslate: () => void
    isLogicTerminalOpen?: boolean
    onCloseLogicTerminal?: () => void
    logicBundle?: any
    onLogicTerminalOpen?: (element: PicoElement) => void
}

export function StudyCanvas({
    stakeholderMode,
    config,
    activeWorkflowElement,
    setActiveWorkflowElement,
    setActiveTab,
    pico,
    setPico,
    onTranslate,
    isLogicTerminalOpen = false,
    onCloseLogicTerminal,
    logicBundle,
    onLogicTerminalOpen
}: StudyCanvasProps) {
    const { protocols } = useProtocolStore()
    const [showCertificate, setShowCertificate] = React.useState(false)

    const MOCK_CERTIFICATE_DATA = {
        studyId: "RWE-2024-001",
        studyTitle: pico?.source || "Daratumumab Comparative Effectiveness",
        datasetName: "TriNetX Enterprise Clinical Data Warehouse",
        generatedAt: new Date().toLocaleDateString() + " 14:02 UTC",
        recommendation: "Go" as const,
        ffpScore: 92,
        ffpBreakdown: {
            clinical: 94,
            regulatory: 88,
            technical: 95
        },
        rationale: "The cohort density exceeds the minimum power requirements (N > 5000) for the specified population. Longitudinality analysis (SPIFD) confirms a median follow-up of 4.2 years post-initial diagnosis, covering primary outcomes.",
        criticalGaps: ["Missing high-resolution ECOG scores for 15% of cohort", "Socio-economic markers sparsely populated"],
        analyticSample: 12450
    }

    const [activePhase, setActivePhase] = React.useState<string>("Phase 01")
    const [sidebarVisible, setSidebarVisible] = React.useState<boolean>(true)

    // Mapping workflow steps to Helix phases
    const handleWorkflowStepChange = (step: string) => {
        if (step === "source") {
            setActivePhase("Phase 02") // Marketplace
        } else if (step === "design") {
            setActivePhase("Phase 03") // Model Architect
        } else {
            setActivePhase("Phase 01") // Literature
        }
    }

    const handleImport = (protocol: ProtocolState) => {
        setPico({
            population: protocol.pico.population,
            intervention: protocol.pico.intervention,
            comparator: protocol.pico.comparison,
            outcome: protocol.pico.outcome,
            source: protocol.title
        })
    }

    return (
        <div className="h-full relative overflow-hidden bg-slate-50/20">
            <AnimatePresence mode="wait">
                {isLogicTerminalOpen && logicBundle ? (
                    <motion.div
                        key="logic-terminal"
                        initial={{ opacity: 0, scale: 1.02 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="absolute inset-0 z-50 bg-white"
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
                        className="p-8 h-full flex flex-col space-y-6 overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-4">
                                <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    onClick={() => setActiveWorkflowElement(null)}
                                    className="h-10 w-10 p-0 rounded-xl hover:bg-muted border border-border/50"
                                >
                                    <ArrowLeft className="h-5 w-5" />
                                </Button>
                                <div>
                                    <h2 className="text-xl font-bold tracking-tight text-foreground capitalize">Designing {activeWorkflowElement}</h2>
                                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mt-1">Target Trial Emulation • ICH-E9(R1)</p>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                                <Button 
                                    onClick={() => onLogicTerminalOpen?.(activeWorkflowElement)}
                                    variant="outline" 
                                    size="sm" 
                                    className="h-9 px-4 rounded-xl font-bold text-[10px] uppercase tracking-wider gap-2 border-indigo-200 text-indigo-700 bg-indigo-50 hover:bg-indigo-100"
                                >
                                    <Binary className="h-4 w-4" />
                                    Logic Terminal
                                </Button>
                            </div>
                        </div>

                        <div className="flex-1 grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-8 min-h-0">
                             <div className="rounded-3xl border border-border bg-card shadow-2xl overflow-hidden flex flex-col relative group">
                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/30 to-emerald-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                                <div className="flex-1 overflow-y-auto">
                                    <PopulationStudyWorkflow
                                        stakeholderMode={stakeholderMode}
                                        element={activeWorkflowElement}
                                        onClose={() => setActiveWorkflowElement(null)}
                                        onStepChange={handleWorkflowStepChange}
                                    />
                                </div>
                             </div>
                             
                             <div className="h-full">
                                <HelixCoPilot 
                                    phase={activePhase} 
                                    pico={pico || {}} 
                                    visible={sidebarVisible}
                                    onToggleVisibility={() => setSidebarVisible(false)}
                                    className="h-full"
                                />
                             </div>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="canvas-overview"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="space-y-8"
                    >
                        <PageHeader
                            title="Study"
                            secondaryTitle="Canvas"
                            description={stakeholderMode === 'regulator'
                                ? "Interactive environment for specifying target-trial emulation parameters and PICO definitions aligned with ICH-E9 standards."
                                : stakeholderMode === 'payer'
                                    ? "Design value-based evidence studies and comparative effectiveness analysis for reimbursement submission."
                                    : "Define clinical investigation parameters for HCP-led observational studies and retrospective analysis."
                            }
                            badge={config.objectiveTitle}
                            badgeVariant={stakeholderMode === 'regulator' ? 'indigo' : stakeholderMode === 'payer' ? 'emerald' : stakeholderMode === 'hcp' ? 'violet' : 'default'}
                            icon={LayoutDashboard}
                            className="pb-0"
                            size="compact"
                        >
                            <div className="flex items-center gap-3">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="outline" size="sm" className="h-8 rounded-lg bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/20 hover:text-indigo-800 dark:hover:text-indigo-300 font-bold gap-2">
                                            <Import className="h-3.5 w-3.5" />
                                            Import Protocol
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent className="w-56" align="end">
                                        <DropdownMenuLabel>Protocol Engine Sources</DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        {protocols.length === 0 ? (
                                            <DropdownMenuItem disabled className="text-xs text-muted-foreground italic">
                                                No protocols found
                                            </DropdownMenuItem>
                                        ) : (
                                            protocols.map(p => (
                                                <DropdownMenuItem key={p.id} onClick={() => handleImport(p)} className="flex flex-col items-start gap-0.5 py-2">
                                                    <span className="font-bold text-xs">{p.title}</span>
                                                    <span className="text-[10px] text-muted-foreground truncate w-full">{p.status} • {new Date(p.lastModified).toLocaleDateString()}</span>
                                                </DropdownMenuItem>
                                            ))
                                        )}
                                    </DropdownMenuContent>
                                </DropdownMenu>

                                <div className="flex items-center gap-3">
                                    <div className="px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest bg-muted/40 text-muted-foreground/80 border border-border/50 shadow-sm">
                                        Study ID: EVD-001-A
                                    </div>
                                    {pico?.source && (
                                        <div className="px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/30 shadow-sm">
                                            Source: {pico.source}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </PageHeader>
                        
                        {/* Feasibility Certificate Overlay */}
                        <AnimatePresence>
                            {showCertificate && (
                                <motion.div 
                                    initial={{ opacity: 0, scale: 1.1 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="fixed inset-0 z-[100] p-6 lg:p-12 overflow-hidden bg-background/80 backdrop-blur-xl flex items-center justify-center"
                                >
                                    <div className="w-full h-full max-w-7xl">
                                         <FeasibilityCertificate 
                                            data={MOCK_CERTIFICATE_DATA} 
                                            onClose={() => setShowCertificate(false)} 
                                         />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-8 items-start">
                            <div className="space-y-8">
                                <div className="rounded-3xl bg-card border border-border p-6 shadow-sm">
                                    <div className="flex gap-4 overflow-x-auto pb-2">
                                        <PhaseCard 
                                            title="Protocol Design" 
                                            active={activePhase === "Phase 01"} 
                                            onClick={() => setActivePhase("Phase 01")}
                                        />
                                        <PhaseCard 
                                            title="Data Feasibility" 
                                            active={activePhase === "Phase 02"} 
                                            onClick={() => setActivePhase("Phase 02")}
                                        />
                                        <PhaseCard 
                                            title="Analytic Model" 
                                            active={activePhase === "Phase 03"} 
                                            onClick={() => setActivePhase("Phase 03")}
                                        />
                                        <PhaseCard 
                                            title="Evidence Output" 
                                            active={activePhase === "Phase 04"} 
                                            onClick={() => setActivePhase("Phase 04")}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <PicoCard
                                        icon={Users}
                                        title="Population"
                                        description={pico?.population || (stakeholderMode === 'regulator'
                                            ? "Oncology MM Cohort"
                                            : stakeholderMode === 'payer'
                                                ? "High-Risk Cost Cohort"
                                                : stakeholderMode === 'hcp'
                                                    ? "Multi-morbid Elderly"
                                                    : "Cross-stakeholder Discovery Cohort")}
                                        color="blue-600"
                                        standards={["OMOP", "RxNorm", "SNOMED"]}
                                        onClick={() => setActiveWorkflowElement("population")}
                                        testId="pico-population-card"
                                    />
                                    <PicoCard
                                        icon={Pill}
                                        title="Intervention"
                                        description={pico?.intervention || "Daratumumab + SoC"}
                                        color="emerald-600"
                                        standards={["RxNorm", "NDC", "CVX"]}
                                        onClick={() => setActiveWorkflowElement("intervention")}
                                        testId="pico-intervention-card"
                                    />
                                    <PicoCard
                                        icon={GitCompare}
                                        title="Comparator"
                                        description={pico?.comparator || "Standard of Care"}
                                        color="amber-600"
                                        standards={["ATC", "RxNorm", "LOINC"]}
                                        onClick={() => setActiveWorkflowElement("comparator")}
                                        testId="pico-comparator-card"
                                    />
                                    <PicoCard
                                        icon={Activity}
                                        title="Outcome"
                                        description={pico?.outcome || "Overall Survival (OS)"}
                                        color="rose-600"
                                        standards={["ICD-10", "MedDRA", "CPT4"]}
                                        onClick={() => setActiveWorkflowElement("outcome")}
                                        testId="pico-outcome-card"
                                    />
                                </div>
                                
                                <div className="rounded-2xl bg-indigo-600 text-primary-foreground p-6 flex items-center justify-between border-b-4 border-indigo-700">
                                    <div className="flex gap-4 items-center">
                                        <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center">
                                            <Binary className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold">Inference Pipeline Primed</p>
                                            <p className="text-xs text-primary-foreground/70">4 Validated Components</p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col sm:flex-row gap-4">
                                        <Button 
                                            onClick={onTranslate}
                                            variant="ghost"
                                            className="text-primary-foreground hover:bg-white/10 rounded-xl font-bold py-6 px-8 h-auto flex items-center gap-3 group border border-white/20 whitespace-nowrap"
                                        >
                                            Emulate Target Trial
                                            <Sparkles className="h-5 w-5 text-indigo-300 group-hover:scale-110 transition-transform" />
                                        </Button>
                                        <Button 
                                            onClick={() => setActiveTab?.('sandbox')}
                                            variant="ghost"
                                            className="text-primary-foreground hover:bg-white/10 rounded-xl font-bold py-6 px-8 h-auto flex items-center gap-3 group whitespace-nowrap"
                                        >
                                            Explore Sandbox
                                            <Search className="h-5 w-5" />
                                        </Button>
                                        <Button 
                                            onClick={() => setShowCertificate(true)}
                                            className="bg-white text-indigo-600 hover:bg-white/90 rounded-xl font-bold py-6 px-8 h-auto flex items-center gap-3 shadow-lg group border-b-2 border-slate-200 whitespace-nowrap"
                                        >
                                            Generate Certificate
                                            <ArrowUpRight className="h-5 w-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            <div className="sticky top-8 space-y-6">
                                <HelixCoPilot 
                                    phase={activePhase} 
                                    pico={pico || {}} 
                                    visible={sidebarVisible}
                                    onToggleVisibility={() => setSidebarVisible(false)}
                                />
                                
                                {!sidebarVisible && (
                                    <div className="flex justify-end pr-2">
                                         <Button 
                                            variant="ghost" 
                                            size="sm" 
                                            onClick={() => setSidebarVisible(true)}
                                            className="h-10 w-10 text-indigo-500 rounded-full hover:bg-indigo-500/10 shadow-lg border border-indigo-200"
                                        >
                                            <Sparkles className="h-5 w-5" />
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

function PhaseCard({ 
    title, 
    active = false,
    onClick
}: { 
    title: string; 
    active?: boolean;
    onClick?: () => void;
}) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "flex-1 min-w-[140px] rounded-[24px] p-5 text-center border transition-all outline-none relative group",
                active 
                    ? "bg-indigo-600 border-indigo-700 text-white shadow-premium shadow-indigo-500/20 scale-[1.02]" 
                    : "bg-card/40 backdrop-blur-sm border-border/50 text-muted-foreground hover:bg-card/60 hover:border-border"
            )}
        >
            <div className={cn("text-xs font-black uppercase tracking-tight", active ? "text-white" : "text-foreground")}>
                {title}
            </div>
            {active && (
                <div className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
                </div>
            )}
        </button>
    )
}
