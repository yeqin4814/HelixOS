"use client"

import React from "react"
import { Users, Pill, GitCompare, Activity, ArrowUpRight, Binary, LayoutDashboard, Search, Import } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/ui/page-header"
import { PicoCard, MarketplaceConcierge, FeasibilityCertificate, AttritionVisualizer } from "@/components/domain/evidence-center"
import { StakeholderType } from "@/lib/evidence-center/types"
import { useProtocolStore, ProtocolState } from "@/lib/stores/protocol-store"
import { Button } from "@/components/ui/button"
import { 
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface StudyCanvasProps {
    stakeholderMode: StakeholderType
    config: any
    setActiveWorkflowElement: (element: any) => void
    setActiveTab?: (tab: any) => void
    prePopulatedPico?: {
        population?: string | null
        intervention?: string | null
        comparator?: string | null
        outcome?: string | null
        source?: string | null
    }
}

export function StudyCanvas({
    stakeholderMode,
    config,
    setActiveWorkflowElement,
    setActiveTab,
    prePopulatedPico: externalPico
}: StudyCanvasProps) {
    const { protocols } = useProtocolStore()
    const [localPico, setLocalPico] = React.useState(externalPico)
    const [showCertificate, setShowCertificate] = React.useState(false)

    const MOCK_CERTIFICATE_DATA = {
        studyId: "RWE-2024-001",
        studyTitle: (localPico || externalPico)?.source || "Daratumumab Comparative Effectiveness",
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

    const handleImport = (protocol: ProtocolState) => {
        setLocalPico({
            population: protocol.pico.population,
            intervention: protocol.pico.intervention,
            comparator: protocol.pico.comparison,
            outcome: protocol.pico.outcome,
            source: protocol.title
        })
    }

    const pico = localPico || externalPico
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-3 duration-500 pb-20">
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
                            <Button variant="outline" size="sm" className="h-8 rounded-lg bg-indigo-500/10 border-indigo-200 text-indigo-700 hover:bg-indigo-500/20 hover:text-indigo-800 font-bold gap-2">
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
                        <div className="px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest bg-muted/30 text-muted-foreground/60 border border-border/50 shadow-sm">
                            Study ID: EVD-001-A
                        </div>
                        {pico?.source && (
                            <div className="px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest bg-blue-500/10 text-blue-500 border border-blue-200 shadow-sm">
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
                    <div className="rounded-2xl bg-card border border-border p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Lifecycle Manifest</h3>
                                <p className="text-xs text-muted-foreground mt-1">Operational Blueprint Tracker</p>
                            </div>
                            <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-xs font-medium text-emerald-700">Phase 1 Active</span>
                            </div>
                        </div>
                        
                        <div className="flex gap-4 overflow-x-auto pb-2">
                            <PhaseCard title="Protocol Design" phase="Phase 01" active />
                            <PhaseCard title="Data Feasibility" phase="Phase 02" />
                            <PhaseCard title="Analytic Model" phase="Phase 03" />
                            <PhaseCard title="Evidence Output" phase="Phase 04" />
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
                    
                    <div className="rounded-2xl bg-primary text-primary-foreground p-6 flex items-center justify-between border-b-4 border-primary/80">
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
                                onClick={() => setActiveTab?.('sandbox')}
                                variant="ghost"
                                className="text-primary-foreground hover:bg-white/10 rounded-xl font-bold py-6 px-8 h-auto flex items-center gap-3 group"
                            >
                                Explore Sandbox
                                <Search className="h-5 w-5" />
                            </Button>
                            <Button 
                                onClick={() => setShowCertificate(true)}
                                className="bg-white text-primary hover:bg-white/90 rounded-xl font-bold py-6 px-8 h-auto flex items-center gap-3 shadow-lg group border-b-2 border-indigo-200"
                            >
                                Generate Certificate
                                <ArrowUpRight className="h-5 w-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="sticky top-8 flex flex-col gap-6">
                    <MarketplaceConcierge 
                        pico={pico || {}} 
                        className="rounded-3xl border shadow-2xl shadow-indigo-500/10 min-h-[600px]"
                    />
                    
                    <div className="p-6 rounded-3xl bg-amber-500/5 border border-amber-500/10 space-y-4">
                        <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                            <h4 className="text-[10px] font-bold uppercase tracking-widest text-amber-700">Feasibility Alert</h4>
                        </div>
                        <p className="text-[11px] font-medium text-amber-900 leading-relaxed">
                            "The <b>Comparator SoC</b> definition has low coverage in 2 of the top recommended datasets. Consider broadening indexing windows."
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

function PhaseCard({ title, phase, active = false }: { title: string; phase: string; active?: boolean }) {
    return (
        <div className={cn(
            "flex-1 min-w-[140px] rounded-xl p-4 text-center border transition-all",
            active 
                ? "bg-primary border-primary text-primary-foreground shadow-sm" 
                : "bg-muted/30 border-border text-muted-foreground hover:bg-muted/50"
        )}>
            <div className={cn("text-[10px] font-semibold uppercase tracking-wider mb-2", active ? "text-primary-foreground/70" : "text-muted-foreground")}>{phase}</div>
            <div className={cn("text-sm font-semibold", active ? "text-primary-foreground" : "text-foreground")}>
                {title}
            </div>
        </div>
    )
}
