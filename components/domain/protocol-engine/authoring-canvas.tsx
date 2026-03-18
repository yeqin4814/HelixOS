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
    Loader2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"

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

import { VersionHistory } from "./version-history"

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
        createVersion
    } = useProtocolStore()
    const [showHarness, setShowHarness] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [isReviewing, setIsReviewing] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const [activeTab, setActiveTab] = useState<'canvas' | 'history'>('canvas')

    const handleLaunch = () => {
        if (!activeProtocol) return

        const params = new URLSearchParams({
            population: activeProtocol.pico.population,
            intervention: activeProtocol.pico.intervention,
            comparator: activeProtocol.pico.comparison,
            outcome: activeProtocol.pico.outcome,
            source: activeProtocol.title,
            launch: 'true'
        })

        router.push(`/evidence-center?${params.toString()}`)
    }

    // Memoize NexusProvider to avoid re-instantiation
    const nexus = useMemo(() => new NexusProvider(), [])

    // Poll for audit logs when sandbox is ready
    useEffect(() => {
        if (activeProtocol?.nexusStatus !== 'ready' || !activeProtocol?.nexusSandboxId) return

        const sandboxId = activeProtocol.nexusSandboxId as string
        const pollLogs = async () => {
            const logs = await nexus.getAuditLogs(sandboxId)
            if (logs && Array.isArray(logs)) {
                // Determine if we have new logs
                const currentLogCount = activeProtocol.auditLogs.length
                const newLogs = logs.slice(currentLogCount)
                newLogs.forEach(log => addAuditLog(log))
            }
        }

        const interval = setInterval(pollLogs, 3000)
        pollLogs() // Initial fetch

        return () => clearInterval(interval)
    }, [activeProtocol?.nexusStatus, activeProtocol?.nexusSandboxId, activeProtocol?.id, nexus])

    const handleAcceptSuggestion = (suggestion: AgentSuggestion) => {
        if (!activeProtocol || !suggestion.suggestedText) return
        updateProtocol({
            pico: {
                ...activeProtocol.pico,
                [suggestion.field]: suggestion.suggestedText
            }
        })
        // Automatically create a version for the agent change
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
            createVersion(rationale)
        }
        
        await new Promise(resolve => setTimeout(resolve, 800))
        setIsSaving(false)
    }

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (!file) return

        setIsUploading(true)
        try {
            await uploadProtocol(file)
        } catch (error) {
            console.error('Error uploading file:', error)
        } finally {
            setIsUploading(false)
            event.target.value = ''
        }
    }

    const handleAgentReview = async () => {
        if (!activeProtocol) return
        
        setIsReviewing(true)
        setShowHarness(true)
        setNexusSandbox('', 'provisioning')
        addAuditLog({ message: 'Initiating Methodological Lock handshake...', type: 'info' })

        try {
            // Step 1: Provision Sandbox on Remote Host
            addAuditLog({ message: 'Resolving "Scientific Screener" blueprint (L4)...', type: 'info' })
            const result = await nexus.provisionSandbox('scientific-screener-v1')
            
            if (result.sandboxId) {
                setNexusSandbox(result.sandboxId, 'ready')
                addAuditLog({ message: `Secure sandbox ${result.sandboxId} provisioned on Nexus host.`, type: 'allow' })
                addAuditLog({ message: 'Commencing Landlock-isolated agent analysis...', type: 'info' })
                addAuditLog({ message: 'Network egress restricted to clinical domains.', type: 'allow' })
            } else {
                throw new Error('Sandbox ID not returned')
            }
        } catch (error) {
            setNexusSandbox('', 'failed')
            addAuditLog({ message: 'Nexus provisioning failed. Critical infra unreachable.', type: 'error' })
        } finally {
            setIsReviewing(false)
        }
    }

    if (!activeProtocol) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-6 p-8 bg-slate-50/50 dark:bg-slate-950/20">
                <div className="h-20 w-20 rounded-3xl bg-indigo-500/10 flex items-center justify-center shadow-inner">
                    <FlaskConical className="h-10 w-10 text-indigo-600 animate-pulse" />
                </div>
                <div className="text-center space-y-2 max-w-sm">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">Scientific Intent</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Create a new protocol to start the agentic PICO refinement flywheel.
                    </p>
                </div>
                <div className="flex gap-4">
                    <Button 
                        size="lg" 
                        onClick={createNewProtocol} 
                        className="bg-indigo-600 hover:bg-indigo-700 rounded-xl px-8 h-12 shadow-lg shadow-indigo-600/20"
                    >
                        <Plus className="h-5 w-5 mr-2" />
                        New Protocol
                    </Button>
                    <div className="relative">
                        <input
                            type="file"
                            accept=".docx"
                            onChange={handleFileUpload}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                            disabled={isUploading}
                        />
                        <Button 
                            size="lg" 
                            variant="outline"
                            className="rounded-xl px-8 h-12 border-indigo-200 hover:bg-indigo-50"
                            disabled={isUploading}
                        >
                            {isUploading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Upload className="h-5 w-5 mr-2" />}
                            Upload Draft
                        </Button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="flex h-full overflow-hidden bg-slate-50 dark:bg-slate-950">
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
                        <div className="max-w-5xl mx-auto space-y-12 p-8 pb-24">
                            <ProtocolIdentity 
                                description={activeProtocol.description || ""}
                                onChange={(description) => updateProtocol({ description })}
                            />

                        {/* PICO Section */}
                        <section className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xl font-bold flex items-center gap-2 text-slate-800 dark:text-slate-100">
                                    <Filter className="h-5 w-5 text-indigo-500" />
                                    PICO Parameters
                                </h3>
                                <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 gap-2 font-bold"
                                    onClick={() => setStatus('draft')}
                                >
                                    <FlaskConical className="h-4 w-4" />
                                    Feasibility Ping
                                </Button>
                            </div>
                            
                            <PicoEditor />

                            {/* Knowledge Grounding Summary */}
                            <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100 dark:border-indigo-900/50 flex items-center justify-between group cursor-pointer hover:bg-indigo-50 dark:hover:bg-indigo-950/20 transition-all">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400">
                                        <LinkIcon className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Knowledge Grounding</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">3 Sources Found from Evidence Center</p>
                                    </div>
                                </div>
                                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </section>

                        {/* Methodological Lock Section */}
                        <section className="space-y-6">
                            <h3 className="text-xl font-bold flex items-center gap-2 text-slate-800 dark:text-slate-100">
                                <Lock className="h-5 w-5 text-indigo-500" />
                                Methodological Lock
                            </h3>
                            
                            {activeProtocol.status === 'validated' ? (
                                <div className="p-8 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 flex flex-col items-center text-center gap-4">
                                    <div className="h-12 w-12 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                                        <CheckCircle2 className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-bold text-emerald-900 dark:text-emerald-100 italic">Validated</h4>
                                        <p className="text-sm text-emerald-700 dark:text-emerald-300 max-w-md mt-1">
                                            The PICO parameters have been validated against the Helix Bio-Graph. Drafting methodology based on validated PICO…
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="p-8 rounded-2xl bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 border-dashed flex flex-col items-center text-center gap-6">
                                    <div className="space-y-2">
                                        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                                            Methodological lock is required before proceeding to automated discovery and screening.
                                        </p>
                                        <p className="text-xs text-slate-500 italic">
                                            Self-correction is disabled after lock to ensure Cochrane-level rigor.
                                        </p>
                                    </div>
                                    <Button 
                                        className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 px-8 py-6 h-auto rounded-xl gap-2 shadow-xl"
                                        onClick={() => setStatus('validated')}
                                    >
                                        <Search className="h-5 w-5" />
                                        Validate & Lock PICO
                                    </Button>
                                </div>
                            )}
                        </section>
                    </div>
                )}
                </main>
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
