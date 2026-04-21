import { Lock, Sparkles } from "lucide-react"
import { Button } from "@/components/atomic/button"

export function GovernanceLayerContent() {
    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-700">
            <section className="space-y-4">
                <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-rose-500" />
                    <h2 className="text-2xl font-bold text-[#1E293B]">Phase 4: Governance & Clean Room</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed max-w-2xl text-[15px]">
                    Enforce strictly prespecified research. The &quot;Clean Room Supervisor&quot; locks the study design before any outcome data exposure.
                </p>
            </section>

            <div className="max-w-3xl mx-auto space-y-8">
                <div className="p-12 rounded-[40px] bg-gradient-to-br from-muted to-muted/80 text-foreground shadow-2xl relative overflow-hidden text-center border-4 border-border">
                    <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />
                    <div className="relative z-10 flex flex-col items-center gap-6">
                        <div className="h-24 w-24 rounded-full bg-[#8B5CF6]/20 flex items-center justify-center border-2 border-[#8B5CF6]/50 shadow-[0_0_50px_rgba(139,92,246,0.3)] group cursor-pointer hover:scale-110 transition-transform">
                            <Lock className="h-10 w-10 text-[#A78BFA]" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-2xl font-black uppercase tracking-tighter">Activate Clean Room Lockdown</h3>
                            <p className="text-muted-foreground text-sm max-w-md mx-auto leading-relaxed">
                                Once activated, the SAP and RWE Protocol will be **Immutable**. Any outcome data access will be logged to an encrypted audit trail.
                            </p>
                        </div>
                        <Button className="mt-4 bg-[#A78BFA] hover:bg-[#8B5CF6] text-foreground font-black h-14 px-12 rounded-2xl text-lg uppercase tracking-widest shadow-xl">
                            Lock & Execute Study
                        </Button>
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
