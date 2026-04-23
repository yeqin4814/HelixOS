import { Lock, Sparkles, ShieldCheck, FileText, Zap, Shield, AlertTriangle, CheckCircle2, History } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"

export interface GovernanceLayerProps {
    grade?: "exploratory" | "standard" | "regulatory";
}

export function GovernanceLayerContent({ grade = "standard" }: GovernanceLayerProps) {
    if (grade === "exploratory") {
        return (
            <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-700">
                <section className="space-y-4">
                    <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        <h2 className="text-2xl font-black text-[#1E293B] uppercase tracking-tighter">Agile Research Track</h2>
                    </div>
                    <p className="text-muted-foreground leading-relaxed max-w-2xl text-[15px]">
                        Fast-track governance for internal hypothesis testing. Full clean-room lockdown is bypassed, but a standard audit trail of data access is maintained.
                    </p>
                </section>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 rounded-2xl border border-border bg-card/50 space-y-4">
                        <div className="flex items-center gap-2 text-emerald-600">
                            <Zap className="h-4 w-4" />
                            <h3 className="text-sm font-bold uppercase tracking-widest">Rapid Execution</h3>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Analytic sandbox is provisioned without immutable protocol constraints. Results can be iterated in real-time.
                        </p>
                    </div>
                    <div className="p-6 rounded-2xl border border-border bg-card/50 space-y-4">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <History className="h-4 w-4" />
                            <h3 className="text-sm font-bold uppercase tracking-widest">Baseline Audit</h3>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Data provenance and query history are logged for reproducibility, but regulatory sign-off is not required.
                        </p>
                    </div>
                </div>

                <div className="pt-8 flex justify-center">
                    <Button className="bg-emerald-600 hover:bg-emerald-500 text-white font-black h-14 px-12 rounded-2xl text-lg uppercase tracking-widest shadow-xl">
                        Launch Agile Workbench
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-700">
            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                        <h2 className="text-2xl font-black text-[#1E293B] uppercase tracking-tighter">Phase 4: Regulatory Governance & Clean Room</h2>
                    </div>
                    <Badge variant="outline" className="text-rose-500 border-rose-200 bg-rose-50 font-black tracking-widest">REGULATORY GRADE</Badge>
                </div>
                <p className="text-muted-foreground leading-relaxed max-w-2xl text-[15px]">
                    Enforce strictly prespecified research. The &quot;Clean Room Supervisor&quot; locks the study design (Protocol + SAP) before any outcome data exposure.
                </p>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Protocol Manifest */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="p-8 rounded-[32px] border border-border bg-card/50 backdrop-blur-sm space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Protocol Manifest (Pre-Lock)</h3>
                            <span className="text-[10px] font-mono text-primary bg-primary/10 px-2 py-0.5 rounded">v1.0.4-DRAFT</span>
                        </div>
                        
                        <div className="space-y-3">
                            {[
                                { label: "Statistical Analysis Plan (SAP)", status: "Verified", icon: FileText },
                                { label: "Cohort Definition (SQL)", status: "Verified", icon: ShieldCheck },
                                { label: "Hypothesis Rationale", status: "Verified", icon: Sparkles },
                                { label: "DPO Data Privacy Review", status: "Pending", icon: Shield, warning: true },
                            ].map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-background border border-border hover:border-primary/20 transition-all group">
                                    <div className="flex items-center gap-3">
                                        <item.icon className={cn("h-4 w-4", item.warning ? "text-amber-500" : "text-emerald-500")} />
                                        <span className="text-xs font-bold text-foreground">{item.label}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {item.warning && <AlertTriangle className="h-3 w-3 text-amber-500" />}
                                        <span className={cn("text-[9px] font-black uppercase tracking-widest", item.warning ? "text-amber-500" : "text-emerald-500")}>
                                            {item.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Clean Room Constraints */}
                    <div className="p-8 rounded-[32px] border border-border bg-card/30 space-y-6">
                        <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Clean Room Analysis Rules</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-start gap-3 p-4 rounded-xl bg-background/50 border border-dashed border-border hover:border-primary/50 transition-all cursor-pointer group">
                                <div className="h-5 w-5 rounded bg-primary/10 flex items-center justify-center border border-primary/20 mt-0.5">
                                    <CheckCircle2 className="h-3 w-3 text-primary" />
                                </div>
                                <div>
                                    <h4 className="text-xs font-bold text-foreground group-hover:text-primary transition-colors">Aggregation Only</h4>
                                    <p className="text-[10px] text-muted-foreground mt-1 leading-snug">Strictly prohibit patient-level record exports.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3 p-4 rounded-xl bg-background/50 border border-dashed border-border hover:border-primary/50 transition-all cursor-pointer group">
                                <div className="h-5 w-5 rounded bg-primary/10 flex items-center justify-center border border-primary/20 mt-0.5">
                                    <CheckCircle2 className="h-3 w-3 text-primary" />
                                </div>
                                <div>
                                    <h4 className="text-xs font-bold text-foreground group-hover:text-primary transition-colors">Small Cell Redaction</h4>
                                    <p className="text-[10px] text-muted-foreground mt-1 leading-snug">Automatically redact results where N &lt; 11.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Secure Action & ID */}
                <div className="space-y-6">
                    <div className="p-8 rounded-[40px] bg-gradient-to-br from-indigo-600 to-indigo-800 text-white shadow-2xl relative overflow-hidden flex flex-col items-center gap-6 text-center">
                        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />
                        <div className="relative z-10 flex flex-col items-center gap-6">
                            <div className="h-20 w-20 rounded-full bg-white/10 flex items-center justify-center border border-white/20 shadow-[0_0_40px_rgba(255,255,255,0.1)] group cursor-pointer hover:scale-110 transition-transform">
                                <Lock className="h-8 w-8 text-white" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-lg font-black uppercase tracking-tighter">Lock Design</h3>
                                <p className="text-indigo-100/70 text-[10px] leading-relaxed max-w-[180px]">
                                    Generate immutable Study Hash and provision Clean Room sandbox.
                                </p>
                            </div>
                            <Button className="w-full bg-white text-indigo-900 hover:bg-indigo-50 font-black h-12 rounded-xl text-xs uppercase tracking-widest shadow-xl">
                                Finalize & Freeze
                            </Button>
                        </div>
                    </div>

                    <div className="p-6 rounded-[24px] border border-border bg-card/20 space-y-4">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Shield className="h-3 w-3" />
                            <span className="text-[9px] font-black uppercase tracking-widest">Handshake Status</span>
                        </div>
                        <div className="font-mono text-[9px] space-y-1 text-muted-foreground">
                            <p className="text-emerald-500">&gt; Nexus Provider Connected</p>
                            <p className="text-emerald-500">&gt; NeMo-Claw Sandbox: WARMING</p>
                            <p className="animate-pulse">&gt; Waiting for DPO Sign-off...</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export function ReportingLayerContent() {
    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-700">
            <section className="space-y-4 text-center max-w-2xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#8B5CF6]/10 text-[#8B5CF6] mb-2">
                    <Sparkles className="h-3 w-3" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Final Phase</span>
                </div>
                <h2 className="text-3xl font-black text-[#1E293B] tracking-tight">Regulatory Output Generation</h2>
                <p className="text-muted-foreground leading-relaxed text-[16px]">
                    Drafting submission-quality artifacts aligned with global RWE standards.
                </p>
            </section>
        </div>
    )
}
