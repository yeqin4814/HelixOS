import { Dna, Library as LibIcon, ChevronRight } from "lucide-react"

export function DataLayerContent() {
    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-700">
            <section className="space-y-4">
                <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#8B5CF6]" />
                    <h2 className="text-2xl font-bold text-[#1E293B]">Phase 3: Data Layer & Synthetic Sandbox</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed max-w-2xl text-[15px]">
                    Address data privacy and control arm limitations. Generate high-fidelity synthetic data or deploy pre-validated Digital Twins for counterfactual analysis.
                </p>
            </section>

            <div className="grid grid-cols-2 gap-8">
                <div className="p-8 rounded-3xl bg-card border border-[#E2E8F0] shadow-sm space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                                <Dna className="h-5 w-5" />
                            </div>
                            <h3 className="font-bold text-[#1E293B]">Synthetic Patient Data</h3>
                        </div>
                        <span className="text-[10px] font-bold bg-[#8B5CF6]/10 text-[#8B5CF6] px-2 py-1 rounded-md uppercase">GAN/VAE Powered</span>
                    </div>

                    <p className="text-xs text-muted-foreground">Generate a feasibility sandbox using generative models to test your protocol without PHI access.</p>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                            <div className="flex flex-col">
                                <span className="text-sm font-bold text-[#1E293B]">Enable Synthetic Sandbox</span>
                                <span className="text-[10px] text-muted-foreground">Create 5,000 synthetic patient records</span>
                            </div>
                            <div className="h-6 w-11 bg-[#8B5CF6] rounded-full relative">
                                <div className="absolute right-1 top-1 h-4 w-4 bg-card rounded-full shadow-sm" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="p-3 rounded-xl border border-[#E2E8F0] bg-card text-center">
                                <div className="text-xs font-bold text-[#1E293B]">98.2%</div>
                                <div className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Fidelity Score</div>
                            </div>
                            <div className="p-3 rounded-xl border border-[#E2E8F0] bg-card text-center">
                                <div className="text-xs font-bold text-[#1E293B]">&lt; 0.1%</div>
                                <div className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Leakage Risk</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-8 rounded-3xl bg-card border border-[#E2E8F0] shadow-sm space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                                <LibIcon className="h-5 w-5" />
                            </div>
                            <h3 className="font-bold text-[#1E293B]">Digital Twin Library</h3>
                        </div>
                        <span className="text-[10px] font-bold bg-[#3B82F6]/10 text-[#3B82F6] px-2 py-1 rounded-md uppercase">Counterfactuals</span>
                    </div>

                    <div className="space-y-3">
                        {[
                            { name: "T2D Cardiovascular Model v4", type: "Oncology", status: "Validated" },
                            { name: "Renal Function Emulator", type: "Chronic Disease", status: "Validated" },
                            { name: "New Twin Generation", type: "Custom", status: "Agentic" }
                        ].map((twin, i) => (
                            <div key={i} className="flex items-center justify-between p-4 rounded-2xl border border-[#E2E8F0] hover:bg-muted/50 transition-colors cursor-pointer group">
                                <div className="flex flex-col">
                                    <span className="text-sm font-bold text-[#1E293B] group-hover:text-[#8B5CF6] transition-colors">{twin.name}</span>
                                    <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">{twin.type}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 uppercase italic tracking-widest">{twin.status}</span>
                                    <ChevronRight className="h-4 w-4 text-muted-foreground/70" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
