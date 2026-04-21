"use client"

import React from "react"
import { ModelCard, AIModel } from "@/components/features/model-card"
import { FacetedFilter } from "@/components/features/faceted-filter"
import { Input } from "@/components/atomic/input"
import { Button } from "@/components/atomic/button"
import { Search, Plus, Filter, Activity, Loader2, ShieldCheck, ShieldAlert, Sparkles, LayoutDashboard, BrainCircuit } from "lucide-react"
import { PageHeader } from "@/components/atomic/page-header"
import { verifyModelComplianceAction, generateTrustReportAction, ComplianceAuditResult } from "@/lib/actions/model-actions"
import { ComplianceReport } from "@/components/features/compliance-report"
import { TrustedAIDashboard as ManagementDashboard } from "@/components/features/trusted-ai-dashboard"
import { useAuth } from "@/components/auth-context"
import { useUnifiedAIModels } from "@/hooks/use-unified-ai-models"
import { useToast } from "@/components/atomic/toast"
import { Skeleton } from "@/components/atomic/skeleton"
import { ModelConcierge } from "@/components/features/ai/model-concierge"
import { ModelDetailView } from "@/components/features/ai/model-detail-view"
import { ModelDetailBenchmarks } from "@/components/features/ai/detail-view/detail-benchmarks"
import { Progress } from "@/components/atomic/progress"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/atomic/dialog"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"


import { ObjectiveSelector } from "@/components/features/ai/objective-selector"

export default function AIRegistryPage() {
    const { isAdmin } = useAuth()
    const [showObservability, setShowObservability] = React.useState(false)
    const { showToast } = useToast()
    const [verifyingId, setVerifyingId] = React.useState<string | null>(null)
    const [isVerifying, setIsVerifying] = React.useState(false)
    const [auditResult, setAuditResult] = React.useState<ComplianceAuditResult | null>(null)
    const [isAuditOpen, setIsAuditOpen] = React.useState(false)
    const [isDetailOpen, setIsDetailOpen] = React.useState(false)
    const [selectedModel, setSelectedModel] = React.useState<AIModel | null>(null)
    const [isConciergeOpen, setIsConciergeOpen] = React.useState(false)
    const [highlightedModelIds, setHighlightedModelIds] = React.useState<string[]>([])

    const {
        models,
        searchQuery,
        setSearchQuery,
        riskFilter,
        setRiskFilter,
        statusFilter,
        setStatusFilter,
        standardsFilter,
        setStandardsFilter,
        selectedObjective,
        setSelectedObjective,
        role,
        totalCount,
        isLoading
    } = useUnifiedAIModels()

    React.useEffect(() => {
        if (!isLoading && models.length > 0 && !selectedModel) {
            setSelectedModel(models[0])
        }
    }, [isLoading, models, selectedModel])

    const isBusinessUser = role === 'business_user'

    const handleModelClick = (model: AIModel) => {
        setSelectedModel(model)
        setIsDetailOpen(true)
    }

    const handleVerifyCompliance = async (model: AIModel) => {
        setIsVerifying(true)
        setVerifyingId(model.id)
        setSelectedModel(model)
        try {
            const result = await verifyModelComplianceAction(model)
            setAuditResult(result)
            setIsAuditOpen(true)
            showToast({
                type: "success",
                title: "Compliance Audit Complete",
                description: `Successfully audited ${model.name}.`
            })
        } catch (error) {
            console.error("Verification failed:", error)
            showToast({
                type: "error",
                title: "Audit Failed",
                description: `Could not complete compliance audit for ${model.name}. Please try again.`
            })
        } finally {
            setIsVerifying(false)
            setVerifyingId(null)
        }
    }

    return (
        <div className="w-full space-y-6 pt-4">
            <div className="w-full">
                <PageHeader
                    title="AI Model"
                    secondaryTitle="Registry"
                    description="Verified catalog of enterprise-validated foundation models, specialized medical agents, and autonomous sub-systems."
                    badge="Intelligence Foundation"
                    badgeVariant="violet"
                    icon={BrainCircuit}
                    className="mb-3"
                >
                    <div className="flex items-center gap-2">
                        {isAdmin && (
                            <Button
                                data-testid="view-toggle"
                                variant={showObservability ? "default" : "outline"}
                                onClick={() => setShowObservability(!showObservability)}
                                className="gap-2 h-9 px-4 rounded-xl text-[11px] font-bold uppercase tracking-widest shadow-sm border-border/50 transition-all"
                            >
                                <LayoutDashboard className="h-4 w-4" />
                                {showObservability ? "Registry View" : "Management View"}
                            </Button>
                        )}
                        {!isAdmin && (
                            <Button
                                data-testid="concierge-trigger"
                                variant="outline"
                                onClick={() => setIsConciergeOpen(true)}
                                className="gap-2 h-9 px-4 rounded-xl text-[11px] font-bold uppercase tracking-widest shadow-sm border-primary/20 hover:border-primary/50 transition-all group shadow-sm bg-background/50"
                            >
                                <Sparkles className="h-4 w-4 text-primary group-hover:scale-110 transition-transform" />
                                Concierge Support
                            </Button>
                        )}
                        <Button className="gap-2 h-9 px-4 rounded-xl text-[11px] font-bold uppercase tracking-widest shadow-premium transition-all hover:scale-[1.02] active:scale-95">
                            <Plus className="h-4 w-4" />
                            Register Model
                        </Button>
                    </div>
                </PageHeader>
            </div>

            <div className="pt-8 pb-20 w-full">
                {showObservability && isAdmin ? (
                    <ManagementDashboard models={models} />
                ) : (
                    <div className="flex h-full gap-6">
                        <aside className="w-[280px] space-y-8 shrink-0 mt-8 sticky top-24 self-start">
                            <div className="relative group p-1 glass-premium rounded-2xl border-white/40 shadow-premium">
                                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/40 group-focus-within:text-primary transition-colors" />
                                <Input
                                    placeholder="Search models…"
                                    className="pl-10 h-11 bg-transparent border-none focus-visible:ring-0 text-sm font-medium"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <FacetedFilter
                                title="Data Standards"
                                options={[
                                    { label: "CDISC (SDTM/ADaM)", value: "cdisc" },
                                    { label: "OMOP (RWE/FHIR)", value: "omop" },
                                    { label: "FHIR", value: "fhir" },
                                ]}
                                selectedValues={standardsFilter ? [standardsFilter] : []}
                                onSelect={(vals) => setStandardsFilter(vals.length > 0 ? vals[vals.length - 1] : null)}
                            />
                            <FacetedFilter
                                title="Risk Level"
                                options={[
                                    { label: "High Risk", value: "high" },
                                    { label: "Medium Risk", value: "medium" },
                                    { label: "Low Risk", value: "low" }
                                ]}
                                selectedValues={riskFilter ? [riskFilter] : []}
                                onSelect={(vals) => setRiskFilter(vals.length > 0 ? vals[vals.length - 1] : null)}
                            />
                            <FacetedFilter
                                title="Lifecycle"
                                options={[
                                    { label: "Production", value: "production" },
                                    { label: "Staging", value: "staging" },
                                    { label: "Development", value: "development" }
                                ]}
                                selectedValues={statusFilter ? [statusFilter] : []}
                                onSelect={(vals) => setStatusFilter(vals.length > 0 ? vals[vals.length - 1] : null)}
                            />

                            <div className="pt-4 border-t border-dashed border-primary/20">
                                <div className="p-5 rounded-3xl glass-premium border-white/50 dark:border-white/10 shadow-sm">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-[10px] font-black tracking-widest text-primary uppercase">Catalog Summary</span>
                                        <span className="text-xs font-black text-primary bg-primary/10 px-2 py-0.5 rounded-lg">{models.length}/{totalCount}</span>
                                    </div>
                                    <p className="text-[11px] text-muted-foreground/80 leading-relaxed font-medium">
                                        {models.length} enterprise-verified models match your current filters.
                                    </p>
                                </div>
                            </div>
                        </aside>

                        <main className="flex-1 space-y-8">
                            {isBusinessUser && (
                                <ObjectiveSelector
                                    selectedObjective={selectedObjective}
                                    onObjectiveChange={setSelectedObjective}
                                />
                            )}

                            <div className="flex flex-col lg:flex-row gap-8">
                                <div className="flex-1 space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-2">
                                            <h2 className="text-xl font-heading font-black tracking-tight text-foreground flex items-center">
                                                Model <span className="text-muted-foreground/40 font-medium ml-1.5">Catalog</span>
                                                <span className="ml-3 text-[10px] font-black text-primary/60 bg-primary/5 px-2 py-0.5 rounded border border-primary/10 tracking-widest">
                                                    {totalCount} TOTAL
                                                </span>
                                            </h2>
                                            <p className="text-xs text-muted-foreground/60 italic border-l-2 border-primary/20 pl-4 py-1">Verified registry of enterprise validated agents and medical sub-systems.</p>
                                        </div>
                                    </div>

                                    {isLoading ? (
                                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                                            {[...Array(4)].map((_, i) => (
                                                <Skeleton key={i} className="h-64 w-full rounded-2xl" />
                                            ))}
                                        </div>
                                    ) : models.length > 0 ? (
                                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                                            {models.map((model: AIModel, idx: number) => {
                                                const isClinicalReasoning = model.id === "gemma4:31b";
                                                const isClinicalFast = model.id === "qwen3.5:9b";
                                                const isSystemDefault = isClinicalReasoning || isClinicalFast;

                                                return (
                                                    <div
                                                        key={model.id}
                                                        className={cn(
                                                            "transition-all duration-500",
                                                            (highlightedModelIds.includes(model.id) || selectedModel?.id === model.id) ? "ring-2 ring-primary ring-offset-2 rounded-xl" : "",
                                                            isSystemDefault ? "relative" : ""
                                                        )}
                                                        onMouseEnter={() => setSelectedModel(model)}
                                                    >
                                                        {isSystemDefault && (
                                                            <div className="absolute -top-2 -right-2 z-20">
                                                                <Badge className={cn(
                                                                    "h-5 px-2 text-[8px] font-black uppercase tracking-widest shadow-lg border-none animate-pulse",
                                                                    isClinicalReasoning ? "bg-violet-600 text-white" : "bg-emerald-600 text-white"
                                                                )}>
                                                                    <Sparkles className="h-2 w-2 mr-1" />
                                                                    {isClinicalReasoning ? "Clinical Reasoning" : "Fast Response"}
                                                                </Badge>
                                                            </div>
                                                        )}
                                                        <ModelCard
                                                            model={model}
                                                            index={idx}
                                                            showObservability={showObservability}
                                                            onVerifyCompliance={() => handleVerifyCompliance(model)}
                                                            onClick={() => handleModelClick(model)}
                                                            isVerifying={verifyingId === model.id}
                                                        />
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <div className="h-96 w-full flex flex-col items-center justify-center rounded-[2rem] border border-dashed border-border/60 bg-muted/20">
                                            <Activity className="h-10 w-10 text-muted-foreground/20 mb-4" />
                                            <h3 className="text-sm font-bold text-muted-foreground">No models found</h3>
                                            <p className="text-xs text-muted-foreground/60 mt-1">Try adjusting your filters or search query.</p>
                                        </div>
                                    )}
                                </div>                                {/* Registry Preview Profile (Static Preview for Loop Compatibility) */}
                                {!showObservability && !isDetailOpen && (
                                    <div className="hidden lg:block w-[400px] shrink-0 space-y-6 animate-in fade-in slide-in-from-right-4 duration-700 self-start sticky top-24">
                                        <div className="p-8 rounded-[2.5rem] glass-premium border-white/40 dark:border-white/10 shadow-premium space-y-8">
                                            <div className="flex items-center gap-4">
                                                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-primary-foreground shadow-glow-sm border border-black/10">
                                                    <Activity className="h-6 w-6" />
                                                </div>
                                                <div>
                                                    <h4 className="text-[10px] font-black uppercase tracking-[0.15em] text-primary/60 mb-0.5">Automated Oversight</h4>
                                                    <p className="text-sm font-black text-foreground tracking-tight">Real-time Performance</p>
                                                </div>
                                            </div>

                                            {selectedModel ? (
                                                <div className="space-y-8">
                                                    <div className="p-5 rounded-3xl glass-premium border-white/20 bg-white/5 shadow-sm">
                                                        <div className="flex items-center justify-between mb-5">
                                                            <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80">Trust Sentiment</h4>
                                                            <Badge variant="outline" className="h-6 px-2 bg-primary/10 text-primary border-primary/30 ring-4 ring-primary/5">
                                                                <span className="text-[11px] font-black">{selectedModel.trustScore?.toFixed(1) || "95.0"}%</span>
                                                            </Badge>
                                                        </div>
                                                        <div className="space-y-4">
                                                            <Progress 
                                                                value={selectedModel.trustScore || 95} 
                                                                className="h-2 bg-primary/10" 
                                                            />
                                                            <div className="flex justify-between text-[9px] font-black uppercase tracking-widest text-primary/40">
                                                                <span>Threshold: 85%</span>
                                                                <span>Status: Nominal</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="p-6 rounded-3xl bg-primary/[0.03] border border-primary/20 relative overflow-hidden group/statement">
                                                        <div className="absolute top-0 right-0 p-3 opacity-10">
                                                            <ShieldCheck className="h-6 w-6 text-primary" />
                                                        </div>
                                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-primary mb-3">AI Synthesis</h4>
                                                        <p className="text-[12px] text-foreground/80 leading-relaxed italic font-medium relative z-10 border-l-2 border-primary/30 pl-4 py-1">
                                                            &ldquo;{selectedModel.trustStatement || "No automated assessment currently available for this model version."}&rdquo;
                                                        </p>
                                                    </div>

                                                    <div className="p-5 rounded-3xl glass-premium border-white/20 bg-white/5">
                                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 mb-5">Technical Benchmarks</h4>
                                                        <ModelDetailBenchmarks model={selectedModel} />
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="h-80 flex flex-col items-center justify-center text-center p-10 glass-premium rounded-3xl border-dashed border-primary/20">
                                                    <Activity className="h-10 w-10 text-primary/10 mb-5 animate-pulse-subtle" />
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-primary/40">Select a model to view benchmarks</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </main>
                    </div>
                )}
            </div>

            <Dialog open={isAuditOpen} onOpenChange={setIsAuditOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto no-scrollbar">
                    <DialogHeader>
                        <DialogTitle>Compliance Audit: {selectedModel?.name}</DialogTitle>
                        <DialogDescription>
                            Real-time governance audit performed by the Helix AI Auditor sub-agent.
                        </DialogDescription>
                    </DialogHeader>
                    {auditResult && (
                        <ComplianceReport
                            report={auditResult}
                            modelName={selectedModel?.name || "Model Audit"}
                        />
                    )}
                </DialogContent>
            </Dialog>

            <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
                <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto no-scrollbar p-0 bg-transparent border-none shadow-none">
                    <DialogTitle className="sr-only">Model Details: {selectedModel?.name}</DialogTitle>
                    <DialogDescription className="sr-only">
                        In-depth technical specifications, performance benchmarks, and governance data for {selectedModel?.name}.
                    </DialogDescription>
                    {selectedModel && (
                        <ModelDetailView model={selectedModel} />
                    )}
                </DialogContent>
            </Dialog>

            <ModelConcierge
                isOpen={isConciergeOpen}
                onClose={() => setIsConciergeOpen(false)}
                onModelsFound={(foundModels) => {
                    setHighlightedModelIds(foundModels.map(m => m.id))
                    // setIsConciergeOpen(false) // Removed to allow users to see RESULTS in modal
                    showToast({
                        type: "success",
                        title: "Concierge Strategy Applied",
                        description: `Found ${foundModels.length} models matching your R&D objective.`
                    })
                }}
            />
        </div>
    )
}
