import { cn } from "@/lib/utils"
import { LayoutDashboard, CheckCircle2, Sparkles, Info } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import type { WorkflowElement } from "@/lib/evidence-center/workflow-studies"

const PICO_DESIGN_HINTS: Record<WorkflowElement, {
    title: string
    description: string
    eligibility: string[]
    exclusions: string[]
}> = {
    population: {
        title: "Population design emphasis",
        description: "Define who enters the cohort and why they map to decision intent.",
        eligibility: ["Age >= 18 years", "Confirmed target diagnosis", "Continuous enrollment window"],
        exclusions: ["Contraindication profile", "Insufficient baseline history", "Competing enrollment bias"],
    },
    intervention: {
        title: "Intervention design emphasis",
        description: "Specify exposure episodes, treatment windows, and continuation rules.",
        eligibility: ["Index exposure identified", "Valid administration route", "Measurable persistence window"],
        exclusions: ["Ambiguous combination therapy", "Insufficient dosing metadata", "Prior conflicting index exposure"],
    },
    comparator: {
        title: "Comparator design emphasis",
        description: "Choose clinically meaningful comparators aligned to treatment context.",
        eligibility: ["Active comparator availability", "Aligned index timing", "Baseline overlap for matching"],
        exclusions: ["Non-overlapping care pathways", "Sparse comparator sample", "Confounded treatment switching"],
    },
    outcome: {
        title: "Outcome design emphasis",
        description: "Pre-specify endpoint hierarchy, follow-up windows, and censoring rules.",
        eligibility: ["Endpoint code-set completeness", "Follow-up window availability", "Event timing consistency"],
        exclusions: ["Non-reproducible endpoint logic", "Excessive censoring risk", "Outcome ascertainment gaps"],
    },
}

export function StudyDesignContent({
    onGenerate,
    studyName,
    setStudyName,
    studyDescription,
    setStudyDescription,
    nameError,
    isGenerating,
    selectedPicoType
}: {
    onGenerate: () => void,
    studyName: string,
    setStudyName: (val: string) => void,
    studyDescription: string,
    setStudyDescription: (val: string) => void,
    nameError?: boolean,
    isGenerating?: boolean,
    selectedPicoType: WorkflowElement
}) {
    const hints = PICO_DESIGN_HINTS[selectedPicoType]

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <section className="space-y-4">
                <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#8B5CF6]" />
                    <h2 className="text-2xl font-bold text-[#1E293B]">Phase 1: Study Objective and Hypothesis</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed max-w-2xl text-[15px]">
                    Define the research objective and scientific hypothesis to ensure causal rigor and avoid common pitfalls like immortal time bias.
                </p>
                <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
                    {hints.title}: {hints.description}
                </p>
            </section>

            <div className="p-8 rounded-3xl bg-card border border-[#E2E8F0] shadow-sm space-y-6">
                <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                        <label
                            htmlFor="study-name"
                            className={cn(
                                "text-xs font-bold uppercase tracking-widest transition-colors",
                                nameError ? "text-red-500" : "text-[#64748B]"
                            )}
                        >
                            Study Name {nameError && <span className="lowercase font-medium ml-2 text-red-400 opacity-80">(Required to proceed)</span>}
                        </label>
                        <Input
                            id="study-name"
                            value={studyName}
                            onChange={(e) => setStudyName(e.target.value)}
                            placeholder="e.g., GLP-1 vs SGLT2i Cardiovascular Risk Study"
                            className={cn(
                                "h-12 text-lg font-semibold bg-muted/30/50 border-border focus:bg-background transition-all shadow-none",
                                nameError && "border-red-300 bg-red-50/10 focus:border-red-500 focus:ring-red-500/10"
                            )}
                        />
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="study-description" className="text-xs font-bold uppercase tracking-widest text-[#64748B]">Description</label>
                        <textarea
                            id="study-description"
                            value={studyDescription}
                            onChange={(e) => setStudyDescription(e.target.value)}
                            placeholder="Describe the research objective and scientific rationale..."
                            className="w-full min-h-[100px] p-4 rounded-xl text-sm bg-muted/30/50 border border-border focus:bg-background focus:ring-2 focus:ring-[#8B5CF6]/20 focus:border-[#8B5CF6] transition-all outline-none"
                        />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2 p-6 rounded-2xl border-2 border-[#E2E8F0] bg-card group hover:border-[#8B5CF6]/50 transition-all cursor-pointer shadow-sm hover:shadow-md">
                    <div className="flex items-start justify-between mb-4">
                        <div className="h-12 w-12 rounded-xl bg-[#F5F3FF] flex items-center justify-center text-[#8B5CF6]">
                            <LayoutDashboard className="h-6 w-6" />
                        </div>
                        <span className="text-[10px] font-bold bg-[#F5F3FF] text-[#8B5CF6] px-2 py-1 rounded-full uppercase tracking-tighter">Regulatory Grade</span>
                    </div>
                    <h3 className="text-lg font-bold mb-1 text-[#1E293B]">Causal Estimand Framework</h3>
                    <p className="text-sm text-muted-foreground">Specify Eligibility, Treatment Assignment, and Outcomes using the RWE framework.</p>
                </div>

                <div className="p-6 rounded-2xl border border-[#E2E8F0] bg-card space-y-4 shadow-sm">
                    <div className="flex items-center justify-between">
                        <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#64748B]">Eligibility Criteria</h4>
                        <span className="h-5 w-5 rounded-full bg-[#EFF6FF] flex items-center justify-center text-[10px] font-bold text-[#3B82F6]">3</span>
                    </div>
                    <div className="space-y-3">
                        {hints.eligibility.map((rule, idx) => (
                            <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-[#F8FAFC] border border-[#EFF6FF] text-sm font-medium text-[#475569]">
                                <CheckCircle2 className="h-4 w-4 text-[#3B82F6]" />
                                {rule}
                            </div>
                        ))}
                    </div>
                    <Button variant="ghost" className="w-full text-[#8B5CF6] text-xs font-bold hover:bg-[#F5F3FF] border border-dashed border-[#DDD6FE] mt-2"> + Add Inclusion Criterion</Button>
                </div>

                <div className="p-6 rounded-2xl border border-[#E2E8F0] bg-card space-y-4 shadow-sm">
                    <div className="flex items-center justify-between">
                        <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#64748B]">Exclusion Criteria</h4>
                        <span className="h-5 w-5 rounded-full bg-[#FEF2F2] flex items-center justify-center text-[10px] font-bold text-[#EF4444]">3</span>
                    </div>
                    <div className="space-y-3">
                        {hints.exclusions.map((rule, idx) => (
                            <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-[#FDF2F2] border border-[#FEE2E2] text-sm font-medium text-[#991B1B]">
                                <div className="h-2 w-2 rounded-full bg-[#EF4444]" />
                                {rule}
                            </div>
                        ))}
                    </div>
                    <Button variant="ghost" className="w-full text-[#EF4444] text-xs font-bold hover:bg-[#FEF2F2] border border-dashed border-[#FECACA] mt-2"> + Add Exclusion Criterion</Button>
                </div>
            </div>

            <div className="p-8 rounded-2xl bg-gradient-to-br from-[#8B5CF6]/10 to-indigo-50 border border-[#8B5CF6]/20 flex gap-6 shadow-sm relative overflow-hidden group">
                <div className="absolute right-0 top-0 h-32 w-32 bg-card/20 rounded-full -mr-16 -mt-16 blur-3xl" />
                <div className="h-12 w-12 min-w-[48px] rounded-xl bg-[#8B5CF6] flex items-center justify-center text-white shadow-lg shadow-purple-200">
                    <Sparkles className="h-6 w-6" />
                </div>
                <div className="space-y-2 relative z-10">
                    <h4 className="text-md font-bold text-[#1E293B]">Cognitive Anchor: Agentic Proposal</h4>
                    <div className="mt-8 p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
                        <div className="flex items-start gap-3">
                            <div className="mt-1 p-1 bg-blue-100 rounded-full">
                                <Info className="h-4 w-4 text-blue-600" />
                            </div>
                            <p className="text-sm text-[#64748B]">
                                I suggest a multi-path scenario tuned for your selected PICO focus. The proposal can anchor endpoint definitions, bias controls, and feasibility thresholds for this design.
                            </p>
                        </div>
                        <Button
                            onClick={onGenerate}
                            disabled={isGenerating}
                            className="mt-4 w-full bg-[#006A9E] hover:bg-[#005a87] text-white flex items-center justify-center gap-2"
                        >
                            {isGenerating ? (
                                <>
                                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Analyzing Scenarios...
                                </>
                            ) : "Generate Scenarios"}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
