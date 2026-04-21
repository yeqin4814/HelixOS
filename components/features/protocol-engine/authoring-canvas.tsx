"use client"

import { useState, useMemo, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useProtocolStore } from "@/lib/stores/protocol-store"
import ProtocolSidebar from "./protocol-sidebar"
import PicoEditor from "./pico-editor"
import AgentHarness, { type AgentSuggestion } from "./agent-harness"
import { NexusProvider } from "@/lib/agent/nexus-provider"
import { CanvasToolbar } from "./canvas-toolbar"
import { ProtocolIdentity } from "./protocol-identity"
import { 
    FlaskConical, 
    LinkIcon, 
    CheckCircle2, 
    Lock,
    Search,
    Filter,
    ArrowRight,
    Plus,
    Sparkles,
    Upload,
    Loader2,
    Wrench,
    BrainCircuit,
    ShieldCheck,
    AlertCircle
} from "lucide-react"
import { cn } from "@/lib/utils"

import { Button } from "@/components/atomic/button"
import { ScrollArea } from "@/components/atomic/scroll-area"
import AgentMethodsLog, { type MethodStep } from "./agent-methods-log"
import { VersionHistory } from "./version-history"
import { ProtocolDesignCard } from "./protocol-design-card"


const mockSuggestions: AgentSuggestion[] = [
    { 
        id: '1', 
        type: 'improvement', 
        field: 'population', 
        reasoning: 'The population description is broad. Specifying NYHA class improves cohort specificity.',
        suggestedText: 'Patients with HFpEF and EF > 40% (NYHA Class II-IV)'
    },
    { 
        id: '2', 
        type: 'improvement', 
        field: 'outcome', 
        reasoning: 'Adding patient-reported outcomes aligned with recent FDA guidance improves regulatory submission strength.',
        suggestedText: 'CV death, heart failure hospitalization, and change in KCCQ physical limitation score'
    }
]

const mockMethodSteps: MethodStep[] = [
    {
        id: '1',
        agent: 'Scientist (Planner)',
        action: 'Decomposed Objective into Task List',
        detail: 'Analyzed "NYHA Heart Failure HFpEF" objective. Identified key sub-tasks: Population Definition (S0), Intervention Modeling (S1), Comparator Selection (S2), and Outcome Harmonization (S3).',
        timestamp: '14:22:05',
        type: 'thought'
    },
    {
        id: '2',
        agent: 'Evidence Librarian',
        action: 'Executed MedicalMCP (ClinicalTrials) Tool',
        detail: 'Queried "HFpEF" status in recent Phase III trials (EMPEROR-Preserved, DELIVER). Found 3 consistent outcome measures: CV Death, HF Hospitalization, and KCCQ-TSS.',
        timestamp: '14:22:15',
        type: 'tool',
        source: 'clinicaltrials.gov'
    },
    {
        id: '3',
        agent: 'Medical Writer',
        action: 'Synthesized Outcome SectionDraft',
        detail: 'Generated primary endpoint as: "Composite of cardiovascular death or worsening heart failure event" following standard HFpEF trial architecture.',
        timestamp: '14:22:30',
        type: 'thought'
    },
    {
        id: '4',
        agent: 'Integrity Auditor',
        action: 'Handshake with Policy Node (L2)',
        detail: 'Verified outcome measure against "Cochrane Bias Framework v2.0". No bias detected in randomization plan.',
        timestamp: '14:22:45',
        type: 'governance'
    }
]

export default function AuthoringCanvas() {
    const router = useRouter()
    const { 
        activeProtocol, 
        updateProtocol, 
        setStatus, 
        createNewProtocol, 
        setNexusSandbox, 
        addAuditLog, 
        uploadProtocol,
        createVersion,
        fetchProtocols,
        saveProtocol
    } = useProtocolStore()
    const [showHarness, setShowHarness] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [isReviewing, setIsReviewing] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const [activeTab, setActiveTab] = useState<'canvas' | 'history'>('canvas')

    const handleLaunch = async () => {
        if (!activeProtocol) return
        setIsUploading(true) // Re-use loading state if appropriate or simple state

        try {
            const response = await fetch('/api/evidence/studies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: activeProtocol.title,
                    origin: 'protocol_engine',
                    protocolId: activeProtocol.id,
                    pico: {
                        population: activeProtocol.pico.population,
                        intervention: activeProtocol.pico.intervention,
                        comparator: activeProtocol.pico.comparison,
                        outcome: activeProtocol.pico.outcome
                    }
                })
            })

            const { study } = await response.json()
            if (study?.id) {
                router.push(`/evidence-center?studyId=${study.id}&source=protocol_engine&launch=true`)
            }
        } catch (error) {
            console.error("Failed to import to Evidence Center:", error)
        } finally {
            setIsUploading(false)
        }
    }

    useEffect(() => {
        fetchProtocols()
    }, [fetchProtocols])

    const nexus = useMemo(() => new NexusProvider(), [])

    useEffect(() => {
        if (activeProtocol?.nexusStatus !== 'ready' || !activeProtocol?.nexusSandboxId) return

        const sandboxId = activeProtocol.nexusSandboxId as string
        const pollLogs = async () => {
            const logs = await nexus.getAuditLogs(sandboxId)
            if (logs && Array.isArray(logs)) {
                const currentLogCount = activeProtocol.auditLogs.length
                const newLogs = logs.slice(currentLogCount)
                newLogs.forEach(log => addAuditLog(log))
            }
        }

        const interval = setInterval(pollLogs, 3000)
        pollLogs()

        return () => clearInterval(interval)
    }, [activeProtocol?.nexusStatus, activeProtocol?.nexusSandboxId, activeProtocol?.id, nexus, activeProtocol?.auditLogs?.length, addAuditLog])

    const handleAcceptSuggestion = (suggestion: AgentSuggestion) => {
        if (!activeProtocol || !suggestion.suggestedText) return
        updateProtocol({
            pico: {
                ...activeProtocol.pico,
                [suggestion.field]: suggestion.suggestedText
            }
        })
        createVersion(
            `Agent Refinement: ${suggestion.field}`,
            { id: 'nexus-agent-1', name: 'Nexus Analyst', type: 'agent' }
        )
    }

    const handleSave = async () => {
        if (!activeProtocol) return
        setIsSaving(true)
        const rationale = prompt('Enter a rationale for this protocol snapshot:', 'Manual save point')
        if (rationale !== null) {
            await createVersion(rationale)
        }
        await saveProtocol()
        setIsSaving(false)
    }

    const handleAgentReview = async () => {
        if (!activeProtocol) return
        setIsReviewing(true)
        setShowHarness(true)
        setNexusSandbox('', 'provisioning')
        addAuditLog({ message: 'Initiating Methodological Lock handshake...', type: 'info' })

        try {
            addAuditLog({ message: 'Resolving "Scientific Screener" blueprint (L4)...', type: 'info' })
            const result = await nexus.provisionSandbox('scientific-screener-v1')
            if (result.sandboxId) {
                setNexusSandbox(result.sandboxId, 'ready')
                addAuditLog({ message: `Secure sandbox ${result.sandboxId} provisioned on Nexus host.`, type: 'allow' })
                addAuditLog({ message: 'Commencing Landlock-isolated agent analysis...', type: 'info' })
            }
        } catch (error) {
            setNexusSandbox('', 'failed')
            addAuditLog({ message: 'Nexus provisioning failed.', type: 'error' })
        } finally {
            setIsReviewing(false)
        }
    }

    if (!activeProtocol) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-12 p-8 bg-slate-50 dark:bg-[#0A0B10] relative overflow-hidden">
                {/* Background decorative elements */}
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
                
                <div className="h-32 w-32 rounded-[3rem] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center shadow-2xl relative group overflow-hidden">
                    <div className="absolute inset-0 bg-primary/10 animate-pulse opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="h-20 w-20 rounded-[2rem] bg-primary/10 flex items-center justify-center border border-primary/20">
                        <FlaskConical className="h-10 w-10 text-primary z-10" />
                    </div>
                    <Sparkles className="h-5 w-5 text-primary absolute top-6 right-6 opacity-40 animate-bounce" />
                </div>
                
                <div className="text-center space-y-4 max-w-md z-10">
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Scientific Intent Hub</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest leading-relaxed opacity-80">
                        Initialize a master protocol to commence the autonomous PICO refinement flywheel.
                    </p>
                </div>
                
                <div className="flex gap-4 z-10 mt-4">
                    <Button 
                        size="lg" 
                        onClick={createNewProtocol} 
                        className="bg-primary hover:bg-primary/90 text-white rounded-2xl px-12 h-16 shadow-premium shadow-primary/20 font-black uppercase tracking-[0.2em] text-[12px] group"
                    >
                        <Plus className="h-5 w-5 mr-3 group-hover:rotate-90 transition-transform" />
                        Create Master Protocol
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="flex h-full overflow-hidden bg-slate-50 dark:bg-[#0A0B10]">
            <ProtocolSidebar />
            
            <div className="flex-1 flex flex-col h-full overflow-hidden">
                <CanvasToolbar 
                    title={activeProtocol.title}
                    onTitleChange={(title) => updateProtocol({ title })}
                    onSave={handleSave}
                    onAgentReview={handleAgentReview}
                    onLaunch={handleLaunch}
                    isReviewing={isReviewing}
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                />

                <main className="flex-1 overflow-auto custom-scrollbar relative">
                    {activeTab === 'history' ? (
                        <VersionHistory />
                    ) : (
                        <div className="max-w-5xl mx-auto space-y-16 p-10 pb-32">
                            <ProtocolIdentity 
                                description={activeProtocol.description || ""}
                                onChange={(description) => updateProtocol({ description })}
                            />

                            <ProtocolDesignCard 
                                studyType={activeProtocol.studyType}
                                methodology={activeProtocol.methodology}
                                irbReviewLevel={activeProtocol.irbReviewLevel}
                            />


                        <section className="space-y-8">
                            <div className="flex items-center justify-between">
                                <h3 className="text-2xl font-black flex items-center gap-4 text-slate-800 dark:text-white uppercase tracking-tight">
                                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/10">
                                        <Filter className="h-6 w-6 text-primary" />
                                    </div>
                                    {activeProtocol.studyType === 'observational' ? 'PECO' : 'PICO'} HUB
                                </h3>

                                {activeProtocol.qualityScore > 0 && (
                                    <div className="flex items-center gap-8 bg-white dark:bg-white/5 p-3 px-6 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm backdrop-blur-md">
                                        <div className="flex flex-col items-end">
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Quality Index</span>
                                            <span className={cn(
                                                "text-xl font-black tracking-tighter",
                                                activeProtocol.qualityScore >= 90 ? "text-success" : "text-warning"
                                            )}>{activeProtocol.qualityScore}%</span>
                                        </div>
                                        {activeProtocol.refinementCount > 0 && (
                                            <div className="flex flex-col items-end border-l border-slate-200 dark:border-white/10 pl-8">
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cycles</span>
                                                <span className="text-xl font-black text-primary tracking-tighter">{activeProtocol.refinementCount}</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            <PicoEditor />
                            
                            <div className="p-6 rounded-3xl bg-primary/[0.03] border border-primary/20 flex items-center justify-between group cursor-pointer hover:bg-primary/[0.06] transition-all shadow-sm backdrop-blur-sm">
                                <div className="flex items-center gap-5">
                                    <div className="h-12 w-12 rounded-2xl bg-white dark:bg-primary/20 text-primary flex items-center justify-center border border-primary/20 shadow-sm">
                                        <LinkIcon className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight">Knowledge Grounding</p>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">3 Institutional Sources Mapped to PICO Node</p>
                                    </div>
                                </div>
                                <div className="h-10 w-10 rounded-full bg-white dark:bg-white/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity border border-slate-200 dark:border-white/10">
                                    <ArrowRight className="h-5 w-5 text-primary" />
                                </div>
                            </div>
                        </section>

                        <section className="space-y-8">
                            <h3 className="text-2xl font-black flex items-center gap-4 text-slate-800 dark:text-white uppercase tracking-tight">
                                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/10">
                                    <Lock className="h-6 w-6 text-primary" />
                                </div>
                                Methodological Lock
                            </h3>
                            
                            {activeProtocol.status === 'locked' ? (
                                <div className="p-12 rounded-[2.5rem] bg-success/5 border border-success/20 flex flex-col items-center text-center gap-8 shadow-premium backdrop-blur-xl relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-8 opacity-10">
                                        <ShieldCheck className="h-32 w-32 text-success" />
                                    </div>
                                    <div className="h-20 w-20 rounded-3xl bg-success/10 text-success flex items-center justify-center border border-success/20 shadow-lg group">
                                        <CheckCircle2 className="h-10 w-10 animate-pulse" />
                                    </div>
                                    <div className="max-w-lg">
                                        <h4 className="text-xl font-black text-success uppercase tracking-widest">Protocol Intelligence Validated</h4>
                                        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-4 leading-relaxed">
                                            The parameters have been cross-checked against the Helix Bio-Graph. Methodological risks have been mitigated by the Sovereign Auditor.
                                        </p>
                                    </div>
                                    <Button variant="outline" className="border-success/20 text-success hover:bg-success/5 rounded-2xl font-black uppercase text-[10px] tracking-widest h-10 px-6">
                                        View Security Hash
                                    </Button>
                                </div>
                            ) : (
                                <div className="p-12 rounded-[2.5rem] bg-white/40 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 border-dashed flex flex-col items-center text-center gap-8 backdrop-blur-sm">
                                    <div className="h-16 w-16 rounded-3xl bg-slate-100 dark:bg-white/5 flex items-center justify-center border border-slate-200 dark:border-white/10">
                                        <ShieldCheck className="h-8 w-8 text-slate-300" />
                                    </div>
                                    <div className="max-w-xs">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Awaiting Verification</p>
                                        <p className="text-xs text-slate-500 mt-2 font-medium">Verify PICO consistency against institutional standards to enable execution pings.</p>
                                    </div>
                                    <Button 
                                        className="bg-primary hover:bg-primary/90 text-white px-10 h-14 rounded-2xl gap-3 shadow-xl shadow-primary/20 font-black uppercase tracking-widest text-[11px]"
                                        onClick={() => setStatus('locked')}
                                    >
                                        <Search className="h-5 w-5" />
                                        Validate & Lock Design
                                    </Button>
                                </div>
                            )}
                        </section>
                    </div>
                    )}
                </main>
            </div>

            <div className="w-[380px] h-full hidden xl:block shadow-2xl border-l border-slate-200 dark:border-white/5 bg-white dark:bg-[#0A0B10]">
                <AgentMethodsLog steps={(activeProtocol?.methodsLog?.length ?? 0) > 0 ? activeProtocol!.methodsLog : mockMethodSteps} />
            </div>



            {showHarness && (
                <AgentHarness 
                    suggestions={mockSuggestions}
                    onAccept={handleAcceptSuggestion}
                    onReject={() => {}}
                    onClose={() => setShowHarness(false)}
                />
            )}
        </div>
    )
}
