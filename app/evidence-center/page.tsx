"use client"

import { useState } from "react"
import {
    Sparkles,
    Users,
    Pill,
    Target,
    Activity,
    Send,
    Plus,
    Database,
    BarChart3,
    FileText as FileTextIcon,
    Search,
    ShieldCheck,
    Loader2,
    AlertCircle
} from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useChat } from "@/lib/hooks/use-chat"
import { PicoCard, StudyCard } from "@/components/domain/evidence-center"
import { TemplateGallery } from "@/components/domain/evidence-center/study-templates"
import { SYNTHETIC_DATASETS } from "@/lib/evidence-center/synthetic-data"
import { calculateTTest } from "@/lib/evidence-center/stats-library"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

type TabId = "canvas" | "sandbox" | "templates"

export default function EvidenceCenterPage() {
    const router = useRouter()
    const [activeTab, setActiveTab] = useState<TabId>("canvas")
    const [selectedDataset, setSelectedDataset] = useState<string | null>(null)
    const [isExecuting, setIsExecuting] = useState(false)
    const [queryResult, setQueryResult] = useState<{ count: number; avg: number } | null>(null)
    const [queryError, setQueryError] = useState<string | null>(null)

    const { history, input, setInput, send } = useChat([
        {
            role: "assistant",
            content: "Welcome to the Evidence Center! I've loaded the latest synthetic patient datasets (10k+ records) and SAP templates. How can I help you design your study today?"
        }
    ])

    const handleSend = () => send(input)

    // Mock statistical analysis for sandbox
    const statsResult = calculateTTest([12, 14, 15, 12, 13], [18, 20, 22, 19, 21])

    const runSyntheaQuery = async () => {
        setIsExecuting(true)
        setQueryResult(null)
        setQueryError(null)
        try {
            // This SQL matches the 'Certified' model we added to EASL
            const sql = 'SELECT patient_id, COUNT(*) as cond_count FROM synthea_conditions WHERE display = "Prediabetes" GROUP BY patient_id';
            const res = await fetch('/api/rwe/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sql })
            });
            const data = await res.json();
            if (data.results) {
                setQueryResult({
                    count: data.results.length,
                    avg: data.results.reduce((acc: number, curr: { cond_count: number }) => acc + curr.cond_count, 0) / data.results.length
                })
            } else if (data.error) {
                setQueryError(data.error)
            }
        } catch (e) {
            setQueryError(e instanceof Error ? e.message : "Failed to execute clinical logic")
            console.error("Query failed", e)
        } finally {
            setIsExecuting(false)
        }
    }

    return (
        <div className="flex h-full bg-background overflow-hidden">
            {/* Left Sidebar - Navigation / Context */}
            <div className="w-64 border-r border-border bg-muted/20 flex flex-col">
                <div className="p-4 space-y-4">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-2">
                        Research Hub
                    </h2>
                    <nav className="space-y-1">
                        <button
                            onClick={() => setActiveTab("canvas")}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === "canvas" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"}`}
                        >
                            <Target className="h-4 w-4" />
                            Study Canvas
                        </button>
                        <button
                            onClick={() => setActiveTab("sandbox")}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === "sandbox" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"}`}
                        >
                            <Database className="h-4 w-4" />
                            Data Sandbox
                        </button>
                        <button
                            onClick={() => setActiveTab("templates")}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === "templates" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"}`}
                        >
                            <FileTextIcon className="h-4 w-4" />
                            Protocol Library
                        </button>
                    </nav>
                </div>

                <div className="mt-auto p-4 border-t border-border">
                    <div className="rounded-lg bg-card border border-border p-3 space-y-2">
                        <div className="flex items-center gap-2">
                            <Activity className="h-3 w-3 text-emerald-500" />
                            <span className="text-[10px] font-bold uppercase text-muted-foreground">Live Data Link</span>
                        </div>
                        <p className="text-xs font-medium">Synthetic Patient Pool</p>
                        <div className="text-xl font-bold text-primary">35,500</div>
                    </div>
                </div>
            </div>

            {/* Main Canvas Area */}
            <div className="flex-1 overflow-auto">
                <div className="h-full p-8">
                    <div className="max-w-5xl mx-auto space-y-8">
                        {activeTab === "canvas" && (
                            <div className="space-y-8 animate-in fade-in duration-500">
                                <div className="space-y-2">
                                    <h1 className="text-3xl font-bold tracking-tight">Research Design Canvas</h1>
                                    <p className="text-muted-foreground">Model your Real World Evidence (RWE) study using structured PICO building blocks.</p>
                                </div>

                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                    <PicoCard icon={Users} title="Population" description="Oncology MM Cohort" color="blue-500" standards={["OMOP", "RxNorm"]} />
                                    <PicoCard icon={Pill} title="Intervention" description="Daratumumab + SoC" color="emerald-500" standards={["RxNorm", "NDC"]} />
                                    <PicoCard icon={Target} title="Comparator" description="Standard of Care" color="amber-500" standards={["RxNorm"]} />
                                    <PicoCard icon={Activity} title="Outcome" description="PFS / OS" color="purple-500" standards={["SDTM", "ADaM"]} />
                                </div>

                                <div className="pt-8 space-y-4">
                                    <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Recent Evidence Generation</h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <StudyCard title="GLP-1 Comparative Effectiveness" status="active" phase="Analysis" updated="2h ago" standards={["OMOP"]} />
                                        <StudyCard title="Synthea: Prediabetes Comorbidity RWE" status="active" phase="EASL Logic Applied" updated="Just now" standards={["OMOP", "FHIR"]} />
                                        <StudyCard title="Multiple Myeloma LoT Analysis" status="review" phase="Peer Review" updated="1d ago" standards={["CDISC", "SDTM"]} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "sandbox" && (
                            <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                                <div className="space-y-2">
                                    <h1 className="text-3xl font-bold tracking-tight">Analytical Sandbox</h1>
                                    <p className="text-muted-foreground">Perform real-time statistical tests on live synthetic patient data.</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {/* Data Source Selection */}
                                    <div className="md:col-span-2 space-y-4">
                                        <h3 className="text-sm font-semibold flex items-center gap-2">
                                            <Search className="h-4 w-4 text-primary" />
                                            Active Synthetic Datasets
                                        </h3>
                                        <div className="grid grid-cols-1 gap-3">
                                            {SYNTHETIC_DATASETS.map((ds, i) => (
                                                <div
                                                    key={i}
                                                    onClick={() => setSelectedDataset(ds.name)}
                                                    className={cn(
                                                        "p-4 rounded-xl border transition-all cursor-pointer group",
                                                        selectedDataset === ds.name ? "border-primary bg-primary/5 shadow-sm" : "border-border bg-card hover:border-primary"
                                                    )}
                                                >
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <div className="text-sm font-bold group-hover:text-primary transition-colors">{ds.name}</div>
                                                                {ds.standards && ds.standards.length > 0 && (
                                                                    <div className="flex gap-1">
                                                                        {ds.standards.map((s, idx) => (
                                                                            <span key={idx} className={cn(
                                                                                "flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter",
                                                                                ["CDISC", "SDTM", "ADaM"].includes(s)
                                                                                    ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                                                                                    : "bg-indigo-500/10 text-indigo-600 border border-indigo-500/20"
                                                                            )}>
                                                                                {["CDISC", "SDTM", "ADaM"].includes(s) && <Sparkles className="h-2 w-2" />}
                                                                                {s}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <p className="text-xs text-muted-foreground mt-1">{ds.description}</p>
                                                            {ds.name.includes("Synthea") && (
                                                                <div className="flex items-center gap-2 mt-2">
                                                                    <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 text-[8px] font-black uppercase tracking-tighter">
                                                                        EASL Certified
                                                                    </span>
                                                                    <span
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            router.push('/command-center?tab=mission-control');
                                                                        }}
                                                                        className="text-[8px] font-bold text-slate-400 font-mono hover:text-indigo-500"
                                                                    >
                                                                        model-synthea-prediabetes
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="text-[10px] font-mono bg-muted px-2 py-1 rounded">
                                                            N={ds.patientCount.toLocaleString()}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Quick Stats Result */}
                                    <div className="space-y-4">
                                        <h3 className="text-sm font-semibold flex items-center gap-2">
                                            <BarChart3 className="h-4 w-4 text-emerald-500" />
                                            Sandbox Inference
                                        </h3>
                                        {selectedDataset?.includes("Synthea") ? (
                                            <div className="p-6 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 space-y-4">
                                                <div className="space-y-1">
                                                    <div className="text-[10px] font-bold uppercase text-indigo-600/60 tracking-wider font-mono">
                                                        Synthea Certified Logic Execution
                                                    </div>
                                                    <div className="text-lg font-black text-indigo-900 leading-tight">
                                                        Prediabetes Screening Study
                                                    </div>
                                                </div>

                                                {queryResult ? (
                                                    <div className="p-4 bg-white/50 rounded-xl border border-indigo-100 space-y-3">
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase">Target Cohort</span>
                                                            <span className="text-sm font-black text-indigo-600">{queryResult.count} Patients</span>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase">Avg Condition Density</span>
                                                            <span className="text-sm font-black text-indigo-600">{queryResult.avg.toFixed(1)} / Pat</span>
                                                        </div>
                                                        <div className="pt-2 border-t border-indigo-100 flex items-center gap-2">
                                                            <ShieldCheck className="h-3 w-3 text-emerald-500" />
                                                            <span className="text-[9px] font-bold text-emerald-600 uppercase">Logic Verified via EASL</span>
                                                        </div>
                                                    </div>
                                                ) : queryError ? (
                                                    <div className="p-4 bg-red-500/5 rounded-xl border border-red-500/20 space-y-2">
                                                        <div className="flex items-center gap-2">
                                                            <AlertCircle className="h-3 w-3 text-red-500" />
                                                            <span className="text-[10px] font-bold text-red-600 uppercase">EASL Error</span>
                                                        </div>
                                                        <p className="text-[11px] font-medium text-red-900 leading-tight">{queryError}</p>
                                                        <Button
                                                            onClick={runSyntheaQuery}
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 text-[10px] font-bold uppercase tracking-tight text-red-600 hover:bg-red-500/10 px-0"
                                                        >
                                                            Retry Execution
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <Button
                                                        onClick={runSyntheaQuery}
                                                        disabled={isExecuting}
                                                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[11px] uppercase tracking-wider py-6"
                                                    >
                                                        {isExecuting ? (
                                                            <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Executing EASL Model...</>
                                                        ) : (
                                                            "Run Certified Query"
                                                        )}
                                                    </Button>
                                                )}

                                                <p className="text-[10px] text-slate-500 leading-relaxed italic">
                                                    Execution utilizes the <span className="font-mono bg-indigo-100 text-indigo-700 px-1 rounded">model-synthea-prediabetes</span> logic codified in the Governance layer.
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="p-5 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-4 text-foreground">
                                                <div className="space-y-1">
                                                    <div className="text-[10px] font-bold uppercase text-emerald-600/60 tracking-wider font-mono">
                                                        {statsResult.testName}
                                                    </div>
                                                    <div className="text-2xl font-bold text-emerald-700">
                                                        P={statsResult.pValue.toFixed(4)}
                                                    </div>
                                                </div>
                                                <p className="text-xs leading-relaxed text-emerald-800/80 italic">
                                                    "{statsResult.interpretation}"
                                                </p>
                                                <div className="pt-2 border-t border-emerald-500/10">
                                                    <div className="flex justify-between text-[10px] font-mono text-emerald-600">
                                                        <span>STAT: {statsResult.statistic.toFixed(2)}</span>
                                                        <span>DF: {statsResult.df}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "templates" && (
                            <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                                <div className="space-y-2">
                                    <h1 className="text-3xl font-bold tracking-tight">Protocol & Template Library</h1>
                                    <p className="text-muted-foreground">Accelerate study design with regulatory-grade SAP and Publication templates.</p>
                                </div>

                                <div className="space-y-8">
                                    <section className="space-y-4">
                                        <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Statistical Analysis Plans (SAP)</h2>
                                        <TemplateGallery type="sap" onSelect={(id) => console.log("Selected SAP:", id)} />
                                    </section>
                                    <section className="space-y-4">
                                        <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Publication Output Templates</h2>
                                        <TemplateGallery type="publication" onSelect={(id) => console.log("Selected Pub:", id)} />
                                    </section>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* AI Chat Sidebar */}
            <div className="w-80 border-l border-border bg-muted/30 flex flex-col">
                <div className="p-4 border-b border-border bg-card">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                            <Sparkles className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">Orchestrator Agent</h3>
                            <p className="text-sm font-bold text-foreground">Helix Research Co-Pilot</p>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-auto p-4 space-y-4">
                    {history.map((msg, i) => (
                        <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm shadow-sm ${msg.role === "user"
                                ? "bg-primary text-primary-foreground rounded-tr-sm"
                                : "bg-card border border-border rounded-tl-sm text-muted-foreground"
                                }`}>
                                <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="p-4 border-t border-border bg-card/50">
                    <div className="relative">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSend()}
                            placeholder="Ask Research Co-Pilot…"
                            className="w-full h-11 pl-4 pr-12 rounded-xl border border-input bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 backdrop-blur-sm"
                        />
                        <Button
                            size="icon"
                            variant="ghost"
                            onClick={handleSend}
                            disabled={!input.trim()}
                            className="absolute right-1 top-1 h-9 w-9 rounded-lg hover:bg-primary/10 hover:text-primary transition-all"
                        >
                            <Send className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
