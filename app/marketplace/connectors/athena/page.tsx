"use client"

import React, { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Activity, CheckCircle2, XCircle, Loader2, ArrowLeft, ArrowRight,
    Search, Server, Globe, Zap, Shield, ChevronRight, RefreshCw,
    Layers, Command, Info, ExternalLink
} from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/atomic/button'
import { cn } from '@/lib/utils'

// =============================================================================
// Domain Types (Value Objects)
// =============================================================================

interface Credentials {
    baseUrl: string
}

interface TestResult {
    success: boolean
    message: string
    version?: string
    details?: any
}

interface ConceptAsset {
    id: string
    name: string
    type: string
    metadata: {
        code: string
        vocabulary: string
        domain: string
        conceptClass: string
        standardConcept: string
        invalidReason: string
    }
}

type WizardStep = 0 | 1 | 2

const STEPS = [
    { label: 'Configuration', icon: Server },
    { label: 'Test Connection', icon: Shield },
    { label: 'Concept Explorer', icon: Search },
] as const

// =============================================================================
// Helper Components (SRP)
// =============================================================================

function InfoCard({ icon: Icon, title, description }: { icon: any, title: string, description: string }) {
    return (
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/50 flex items-start gap-3 mt-4">
            <div className="h-10 w-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-teal-600 shadow-sm">
                <Icon className="h-5 w-5" />
            </div>
            <div>
                <h4 className="text-xs font-black uppercase text-slate-800 mb-1">{title}</h4>
                <p className="text-[11px] text-slate-500 font-medium leading-relaxed">{description}</p>
            </div>
        </div>
    )
}

function DetailItem({ label, value }: { label: string; value: string | number }) {
    return (
        <div>
            <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-0.5">{label}</p>
            <p className="text-xs font-bold font-mono text-slate-700 truncate">{value}</p>
        </div>
    )
}

// =============================================================================
// Wizard Step Components (SRP/OCP)
// =============================================================================

function ConfigurationStep({ creds, setCreds }: { creds: Credentials, setCreds: (c: Credentials) => void }) {
    return (
        <motion.div
            key="config"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="rounded-3xl bg-white/80 backdrop-blur-xl border border-slate-200/60 shadow-xl p-8 lg:p-12 overflow-hidden relative"
        >
            <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                <Activity className="h-40 w-40 text-teal-600" />
            </div>

            <div className="max-w-2xl">
                <h2 className="text-xl font-bold text-slate-900 mb-2">Configure Athena Instance</h2>
                <p className="text-sm text-slate-500 mb-8 leading-relaxed">
                    Define your self-hosted Athena instance endpoint to enable federated concept resolution.
                </p>

                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Base URL</label>
                        <div className="relative group">
                            <Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="https://athena.clinivisa.com"
                                value={creds.baseUrl}
                                onChange={(e) => setCreds({ baseUrl: e.target.value })}
                                className="w-full h-14 pl-12 pr-4 rounded-2xl border border-slate-200 bg-white text-base font-medium focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 transition-all outline-none shadow-sm"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                        <InfoCard icon={Zap} title="REST Federated" description="Access OHDSI concepts via standardized API v1 endpoint." />
                        <InfoCard icon={Shield} title="Local Only" description="Data remains within your private network infrastructure." />
                    </div>
                </div>
            </div>
        </motion.div>
    )
}

function ConnectionStep({ testing, testResult, creds, onRetry }: { testing: boolean, testResult: TestResult | null, creds: Credentials, onRetry: () => void }) {
    return (
        <motion.div
            key="test"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="rounded-3xl bg-white/80 backdrop-blur-xl border border-slate-200/60 shadow-xl p-8 lg:p-12"
        >
            <h2 className="text-xl font-bold text-slate-900 mb-1">Health Check</h2>
            <p className="text-sm text-slate-500 mb-8">Validating Athena service availability…</p>

            <div className="flex flex-col items-center justify-center py-12 gap-8">
                {testing && (
                    <div className="flex flex-col items-center gap-4">
                        <div className="h-24 w-24 rounded-full bg-teal-50 flex items-center justify-center border-2 border-teal-100/50">
                            <Loader2 className="h-10 w-10 text-teal-500 animate-spin" />
                        </div>
                        <p className="text-sm font-bold text-slate-600 animate-pulse">Pinging <span className="text-teal-600">{creds.baseUrl}</span>…</p>
                    </div>
                )}
                {testResult && !testing && (
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center gap-6 w-full max-w-lg">
                        <div className={cn("h-24 w-24 rounded-full flex items-center justify-center", testResult.success ? "bg-emerald-50 border-2 border-emerald-100" : "bg-red-50 border-2 border-red-100")}>
                            {testResult.success
                                ? <CheckCircle2 className="h-12 w-12 text-success" />
                                : <XCircle className="h-12 w-12 text-red-500" />
                            }
                        </div>
                        <div className="text-center">
                            <p className={cn("text-lg font-bold mb-1", testResult.success ? "text-emerald-700" : "text-red-700")}>
                                {testResult.success ? "Connection Established" : "Connection Failed"}
                            </p>
                            <p className="text-sm text-slate-500 px-8">{testResult.message}</p>
                        </div>

                        {testResult.success && (
                            <div className="w-full grid grid-cols-2 gap-px bg-slate-200 border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                                <div className="bg-slate-50 p-4">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Version</p>
                                    <p className="text-sm font-bold text-slate-700">{testResult.version}</p>
                                </div>
                                <div className="bg-slate-50 p-4 text-left">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Status</p>
                                    <div className="text-sm font-bold text-emerald-600 flex items-center gap-1.5 uppercase tracking-tighter">
                                        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> Online
                                    </div>
                                </div>
                            </div>
                        )}

                        {!testResult.success && (
                            <Button variant="outline" size="sm" onClick={onRetry} className="gap-2 font-bold px-6 py-5 rounded-xl border-slate-200">
                                <RefreshCw className="h-4 w-4" /> Try Again
                            </Button>
                        )}
                    </motion.div>
                )}
            </div>
        </motion.div>
    )
}

interface ExplorerStepProps {
    searchQuery: string
    setSearchQuery: (q: string) => void
    searching: boolean
    onSearch: () => void
    results: ConceptAsset[]
    selectedConcept: ConceptAsset | null
    onSelect: (c: ConceptAsset) => void
}

function ExplorerStep({ searchQuery, setSearchQuery, searching, onSearch, results, selectedConcept, onSelect }: ExplorerStepProps) {
    return (
        <motion.div
            key="explorer"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
            <div className="lg:col-span-8 flex flex-col gap-4">
                <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="relative mb-6">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search concepts (e.g. Aspirin, Type 2 Diabetes)..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                            className="w-full h-14 pl-12 pr-4 rounded-2xl border border-slate-100 bg-slate-50 text-base font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all outline-none"
                        />
                        <Button
                            onClick={onSearch}
                            disabled={searching || !searchQuery.trim()}
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl h-10 px-4 font-bold"
                        >
                            {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <ChevronRight className="h-4 w-4" />}
                        </Button>
                    </div>

                    <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                        {results.map((concept: ConceptAsset) => (
                            <div
                                key={concept.id}
                                onClick={() => onSelect(concept)}
                                className={cn(
                                    "p-4 rounded-2xl border transition-all cursor-pointer group",
                                    selectedConcept?.id === concept.id
                                        ? "bg-teal-50 border-teal-200 shadow-sm"
                                        : "bg-white border-slate-100 hover:border-slate-300 hover:shadow-md"
                                )}
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 text-left">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-[10px] font-black tracking-widest text-teal-600 bg-teal-500/10 px-2 py-0.5 rounded-full uppercase">{concept.metadata.vocabulary}</span>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{concept.metadata.domain}</span>
                                        </div>
                                        <h4 className="font-bold text-slate-900 group-hover:text-teal-700 transition-colors leading-tight">{concept.name}</h4>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                        <span className="text-[10px] font-mono font-bold text-slate-400">{concept.id}</span>
                                        <span className={cn("text-[9px] px-1.5 py-0.5 rounded font-black uppercase",
                                            concept.metadata.standardConcept === 'Standard' ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                                        )}>
                                            {concept.metadata.standardConcept}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {results.length === 0 && !searching && (
                            <div className="py-20 text-center flex flex-col items-center justify-center opacity-40">
                                <Command className="h-12 w-12 mb-4" />
                                <p className="text-sm font-bold">Search OHDSI Unified Vocabularies</p>
                                <p className="text-[10px] uppercase tracking-widest mt-1">10M+ Concepts Available</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-4">
                <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sticky top-6">
                    {selectedConcept ? (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <div className="flex items-center gap-2 mb-6">
                                <div className="p-2 rounded-xl bg-teal-50 text-teal-600">
                                    <Info className="h-5 w-5" />
                                </div>
                                <h3 className="font-black uppercase tracking-widest text-xs text-slate-800">Concept Details</h3>
                            </div>

                            <div className="space-y-6 text-left">
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1.5">Standard Name</p>
                                    <p className="text-sm font-bold text-slate-900 leading-snug">{selectedConcept.name}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <DetailItem label="Concept Code" value={selectedConcept.metadata.code} />
                                    <DetailItem label="Concept ID" value={selectedConcept.id} />
                                    <DetailItem label="Vocabulary" value={selectedConcept.metadata.vocabulary} />
                                    <DetailItem label="Domain" value={selectedConcept.metadata.domain} />
                                </div>

                                <hr className="border-slate-100" />

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Standard Mapping</span>
                                        <div className={cn("h-2 w-2 rounded-full", selectedConcept.metadata.standardConcept === 'Standard' ? "bg-emerald-500" : "bg-amber-500")} />
                                    </div>
                                    <p className="text-xs font-semibold text-slate-700">
                                        This concept is designated as <span className="text-teal-600 font-black">{selectedConcept.metadata.standardConcept}</span>.
                                    </p>
                                </div>

                                <Button variant="outline" className="w-full h-11 rounded-xl border-slate-200 group text-xs font-bold gap-2" asChild>
                                    <a href={`https://athena.ohdsi.org/search-terms/terms/${selectedConcept.id}`} target="_blank" rel="noreferrer">
                                        View on OHDSI Athena <ExternalLink className="h-3 w-3 opacity-50 group-hover:opacity-100 transition-opacity" />
                                    </a>
                                </Button>
                            </div>
                        </motion.div>
                    ) : (
                        <div className="py-32 text-center opacity-30">
                            <Layers className="h-10 w-10 mx-auto mb-3" />
                            <p className="text-[10px] uppercase font-black tracking-widest leading-relaxed">Select a concept<br />to preview metadata</p>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    )
}

// =============================================================================
// Controller (Main Page)
// =============================================================================

export default function AthenaConnectorPage() {
    const [step, setStep] = useState<WizardStep>(0)
    const [creds, setCreds] = useState<Credentials>({
        baseUrl: 'https://athena.clinivisa.com'
    })
    const [testResult, setTestResult] = useState<TestResult | null>(null)
    const [testing, setTesting] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [searchResults, setSearchResults] = useState<ConceptAsset[]>([])
    const [searching, setSearching] = useState(false)
    const [selectedConcept, setSelectedConcept] = useState<ConceptAsset | null>(null)

    const canProceed = step === 0
        ? creds.baseUrl.trim() !== ''
        : step === 1 ? testResult?.success === true
            : true

    // =========================================================================
    // API Actions (Domain Logic)
    // =========================================================================

    const handleTest = useCallback(async () => {
        setTesting(true)
        setTestResult(null)
        try {
            const res = await fetch('/api/connectors/athena/test', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(creds),
            })
            const data = await res.json()
            setTestResult(data)
        } catch {
            setTestResult({ success: false, message: 'Network error. Please check if the Athena server is running.' })
        }
        setTesting(false)
    }, [creds])

    const handleSearch = useCallback(async () => {
        if (!searchQuery.trim()) return
        setSearching(true)
        try {
            const res = await fetch('/api/connectors/athena/search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ credentials: creds, query: searchQuery }),
            })
            const data = await res.json()
            if (data.success) {
                setSearchResults(data.data)
            }
        } catch { /* ignore */ }
        setSearching(false)
    }, [creds, searchQuery])

    useEffect(() => {
        if (step === 1 && !testResult && !testing) handleTest()
    }, [step, testResult, testing, handleTest])

    return (
        <div className="min-h-screen bg-transparent p-6 lg:p-10">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto mb-8">
                <Link href="/marketplace" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-teal-600 transition-colors mb-4 font-bold">
                    <ArrowLeft className="h-3.5 w-3.5" /> Back to Marketplace
                </Link>
                <div className="flex items-center gap-4 text-left">
                    <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-teal-200">
                        <Activity className="h-7 w-7 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-heading font-bold text-slate-900">OHDSI Athena Connector</h1>
                        <p className="text-sm text-slate-500">Enable Agentic Semantic Layer (EASL) with OHDSI Controlled Vocabularies</p>
                    </div>
                </div>
            </motion.div>

            {/* Progress UI */}
            <div className="max-w-5xl mx-auto mb-10 overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-2 min-w-max pb-2">
                    {STEPS.map((s, i) => {
                        const Icon = s.icon
                        const isActive = i === step
                        const isDone = i < step
                        return (
                            <React.Fragment key={i}>
                                <button
                                    onClick={() => i <= step && setStep(i as WizardStep)}
                                    disabled={i > step}
                                    className={cn(
                                        "flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all uppercase",
                                        isActive
                                            ? "bg-slate-900 text-white shadow-xl shadow-slate-200"
                                            : isDone
                                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                : "bg-white text-slate-400 border border-slate-100"
                                    )}
                                >
                                    {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                                    <span>{s.label}</span>
                                </button>
                                {i < STEPS.length - 1 && (
                                    <div className={cn("h-px w-8", isDone ? "bg-emerald-300" : "bg-slate-200")} />
                                )}
                            </React.Fragment>
                        )
                    })}
                </div>
            </div>

            {/* Display View Component (OCP) */}
            <div className="max-w-5xl mx-auto">
                <AnimatePresence mode="wait">
                    {step === 0 && <ConfigurationStep creds={creds} setCreds={setCreds} />}
                    {step === 1 && <ConnectionStep testing={testing} testResult={testResult} creds={creds} onRetry={handleTest} />}
                    {step === 2 && (
                        <ExplorerStep
                            searchQuery={searchQuery}
                            setSearchQuery={setSearchQuery}
                            searching={searching}
                            onSearch={handleSearch}
                            results={searchResults}
                            selectedConcept={selectedConcept}
                            onSelect={setSelectedConcept}
                        />
                    )}
                </AnimatePresence>

                {/* Navigation Bar */}
                <div className="flex items-center justify-between mt-12 max-w-5xl mx-auto bg-white/50 backdrop-blur p-4 rounded-3xl border border-slate-200/50 shadow-sm">
                    <Button
                        variant="ghost"
                        onClick={() => setStep((step - 1) as WizardStep)}
                        disabled={step === 0}
                        className="gap-2 font-bold px-6 py-5 rounded-2xl"
                    >
                        <ArrowLeft className="h-4 w-4" /> Previous Step
                    </Button>
                    {step < 2 && (
                        <Button
                            onClick={() => setStep((step + 1) as WizardStep)}
                            disabled={!canProceed}
                            className="gap-2 bg-slate-900 hover:bg-black text-white font-bold px-8 py-5 rounded-2xl shadow-xl shadow-slate-200"
                        >
                            {step === 0 ? "Initialize" : "Explore"} <ArrowRight className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            </div>
        </div>
    )
}
