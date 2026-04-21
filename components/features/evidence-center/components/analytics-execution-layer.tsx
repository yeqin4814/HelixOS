import { cn } from "@/lib/utils"
import { CheckCircle2, BarChart3, Code2, Sparkles } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { DoubleProgrammingDiff } from "@/components/features/evidence-center"

type AnalyticsData = Omit<React.ComponentProps<typeof DoubleProgrammingDiff>, 'onReconcile'>

export function AnalyticsExecutionLayer({
    status,
    selectedMethod,
    onMethodSelect,
    onGenerate,
    data,
    onReconcile
}: {
    status: "idle" | "generating" | "reconciling" | "completed",
    selectedMethod: "iptw" | "msm" | "gformula",
    onMethodSelect: (val: "iptw" | "msm" | "gformula") => void,
    onGenerate: () => void,
    data: AnalyticsData | null,
    onReconcile: () => void
}) {
    if (status === "reconciling" && data) {
        return <DoubleProgrammingDiff {...data} onReconcile={onReconcile} />
    }

    if (status === "completed") {
        return (
            <div className="flex flex-col items-center justify-center py-20 animate-in fade-in zoom-in duration-500">
                <div className="h-20 w-20 rounded-full bg-emerald-50 border-2 border-success flex items-center justify-center text-emerald-600 mb-6 shadow-lg shadow-emerald-100">
                    <CheckCircle2 className="h-10 w-10" />
                </div>
                <h3 className="text-2xl font-bold text-[#1E293B]">Analytics Design Reconciled</h3>
                <p className="text-[#64748B] max-w-sm text-center mt-2 mb-8">
                    Primary and validation scripts have been aligned. The analytics logic is now locked and ready for the Data Layer.
                </p>
                <div className="flex gap-4">
                    <Button variant="outline" onClick={() => onMethodSelect("iptw")}>Reset Design</Button>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-700">
            <section className="space-y-4">
                <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#3B82F6]" />
                    <h2 className="text-2xl font-bold text-[#1E293B]">Phase 2: Analytics Execution</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed max-w-2xl text-[15px]">
                    Shift from basic statistics to robust causal inference. The platform automates regulatory-grade methods with built-in sensitivity analysis and Double Programming validation.
                </p>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="p-8 rounded-3xl bg-card border border-[#E2E8F0] shadow-sm space-y-6">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                            <BarChart3 className="h-5 w-5" />
                        </div>
                        <h3 className="font-bold text-[#1E293B]">Causal Inference Methods</h3>
                    </div>
                    <div className="space-y-3">
                        {[
                            { id: "iptw", label: "IPTW Weighting", desc: "Automated propensity score weighting for broader inference." },
                            { id: "msm", label: "Marginal Structural Models", desc: "Handle time-varying confounders and treatments." },
                            { id: "gformula", label: "G-Formula", desc: "Standardized causal estimand prediction." }
                        ].map((m) => (
                            <div
                                key={m.id}
                                onClick={() => onMethodSelect(m.id as "iptw" | "msm" | "gformula")}
                                className={cn(
                                    "p-4 rounded-2xl border transition-all cursor-pointer group select-none",
                                    selectedMethod === m.id
                                        ? "bg-blue-50 border-blue-300 ring-1 ring-blue-100"
                                        : "bg-muted/30/50 border-[#E2E8F0] hover:border-blue-200"
                                )}
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <span className={cn(
                                        "text-sm font-bold",
                                        selectedMethod === m.id ? "text-blue-900" : "text-[#1E293B]"
                                    )}>{m.label}</span>
                                    <div className={cn(
                                        "h-4 w-4 rounded-full border-2 transition-all",
                                        selectedMethod === m.id ? "border-blue-500 bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" : "border-border"
                                    )} />
                                </div>
                                <p className="text-xs text-muted-foreground leading-relaxed">{m.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="p-8 rounded-3xl bg-card border border-[#E2E8F0] shadow-sm flex flex-col justify-between space-y-8 relative overflow-hidden group">
                    <div className="absolute right-0 top-0 h-32 w-32 bg-emerald-50/50 rounded-full -mr-16 -mt-16 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />

                    <div className="space-y-6 relative z-10">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                                <Code2 className="h-5 w-5" />
                            </div>
                            <h3 className="font-bold text-[#1E293B]">Double Programming</h3>
                        </div>

                        <p className="text-sm text-muted-foreground leading-relaxed italic">
                            The Causal Inference Agent will generate separate **R** (Primary) and **Python** (Validation) scripts to ensure methodological consistency.
                        </p>

                        <div className="p-5 rounded-2xl bg-muted text-muted-foreground/70 font-mono text-[11px] space-y-2 relative overflow-hidden border border-border shadow-inner">
                            <div className="text-muted-foreground"># IPTW Weighting Analysis</div>
                            <div>{"library(weightit)"}</div>
                            <div className="text-emerald-400 opacity-60">{"# [Agentic Logic Staging]"}</div>
                        </div>
                    </div>

                    <Button
                        onClick={onGenerate}
                        disabled={status === "generating"}
                        className="w-full bg-[#1E293B] hover:bg-[#0F172A] text-white font-bold h-14 rounded-2xl shadow-lg relative overflow-hidden"
                    >
                        {status === "generating" ? (
                            <div className="flex items-center gap-3">
                                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Synchronizing Scripts...
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Sparkles className="h-4 w-4" />
                                Generate Analytics Logic
                            </div>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    )
}
