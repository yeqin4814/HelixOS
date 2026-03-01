"use client"

import React from "react"
import { ModelCard, AIModel } from "@/components/domain/model-card"
import { FacetedFilter } from "@/components/domain/faceted-filter"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Plus, Filter, Activity, Loader2, ShieldCheck, ShieldAlert, Sparkles, LayoutDashboard } from "lucide-react"
import { PageHeader } from "@/components/ui/page-header"
import { verifyModelComplianceAction, generateTrustReportAction } from "@/lib/actions/model-actions"
import { ComplianceAuditResult } from "@/lib/agents/model-auditor"
import { ComplianceReport } from "@/components/domain/compliance-report"
import { TrustedAIDashboard as ManagementDashboard } from "@/components/domain/trusted-ai-dashboard"
import { useAuth } from "@/components/auth-context"
import { useAIModels } from "@/hooks/use-ai-models"
import { useToast } from "@/components/ui/toast"
import { Skeleton } from "@/components/ui/skeleton"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog"


export default function AIRegistryPage() {
    const { isAdmin } = useAuth()
    const [showObservability, setShowObservability] = React.useState(false)
    const { showToast } = useToast()
    const [verifyingId, setVerifyingId] = React.useState<string | null>(null)
    const [isVerifying, setIsVerifying] = React.useState(false)
    const [auditResult, setAuditResult] = React.useState<ComplianceAuditResult | null>(null)
    const [isAuditOpen, setIsAuditOpen] = React.useState(false)
    const [selectedModel, setSelectedModel] = React.useState<AIModel | null>(null)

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
        totalCount,
        isLoading
    } = useAIModels()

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
                    title="AI Model Registry"
                    description="Catalog, monitor, and govern AI models and autonomous agents."
                    className="mb-3"
                >
                    <div className="flex items-center gap-2">
                        {isAdmin && (
                            <Button
                                variant={showObservability ? "default" : "outline"}
                                onClick={() => setShowObservability(!showObservability)}
                                className="gap-2 h-9 px-4 rounded-xl text-[11px] font-bold uppercase tracking-widest shadow-sm"
                            >
                                <LayoutDashboard className="h-4 w-4" />
                                {showObservability ? "Registry View" : "Management View"}
                            </Button>
                        )}
                        <Button className="gap-2 h-9 px-4 rounded-xl text-[11px] font-bold uppercase tracking-widest shadow-sm">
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
                        <aside className="w-64 space-y-6 shrink-0 mt-12">
                            <div className="relative group">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                <Input
                                    placeholder="Search models…"
                                    className="pl-9 h-10 rounded-xl border-border/50 focus:border-primary/50"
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
                                activeValue={standardsFilter}
                                onFilterChange={(val: string | null) => setStandardsFilter(val)}
                            />
                            <FacetedFilter
                                title="Risk Level"
                                options={[
                                    { label: "High Risk", value: "high" },
                                    { label: "Medium Risk", value: "medium" },
                                    { label: "Low Risk", value: "low" }
                                ]}
                                activeValue={riskFilter}
                                onFilterChange={(val: string | null) => setRiskFilter(val)}
                            />
                            <FacetedFilter
                                title="Lifecycle"
                                options={[
                                    { label: "Production", value: "production" },
                                    { label: "Staging", value: "staging" },
                                    { label: "Development", value: "development" }
                                ]}
                                activeValue={statusFilter}
                                onFilterChange={(val: string | null) => setStatusFilter(val)}
                            />

                            <div className="pt-4 border-t border-dashed border-border/50">
                                <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-[10px] font-bold text-primary uppercase">Summary</span>
                                        <span className="text-xs font-bold text-primary">{models.length}/{totalCount}</span>
                                    </div>
                                    <p className="text-[10px] text-muted-foreground leading-relaxed">
                                        {models.length} models match your current filters.
                                    </p>
                                </div>
                            </div>
                        </aside>

                        <main className="flex-1 pb-20">
                            {isLoading ? (
                                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
                                    {[...Array(6)].map((_, i) => (
                                        <div key={i} className="rounded-xl glass p-5 animate-pulse">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex items-center gap-3">
                                                    <Skeleton className="h-10 w-10 rounded-lg" />
                                                    <div className="space-y-2">
                                                        <Skeleton className="h-4 w-32" />
                                                        <Skeleton className="h-2 w-20" />
                                                    </div>
                                                </div>
                                                <Skeleton className="h-5 w-16" />
                                            </div>
                                            <Skeleton className="h-10 w-full mb-4" />
                                            <div className="grid grid-cols-2 gap-2 mb-4">
                                                <Skeleton className="h-12 w-full" />
                                                <Skeleton className="h-12 w-full" />
                                            </div>
                                            <div className="flex justify-between items-center pt-3 border-t">
                                                <Skeleton className="h-5 w-24" />
                                                <Skeleton className="h-7 w-20" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
                                    {models.map((model: AIModel, idx: number) => (
                                        <ModelCard
                                            key={model.id}
                                            model={model}
                                            index={idx}
                                            showObservability={showObservability}
                                            onVerifyCompliance={() => handleVerifyCompliance(model)}
                                            isVerifying={verifyingId === model.id}
                                        />
                                    ))}
                                </div>
                            )}
                            {!isLoading && models.length === 0 && (
                                <div className="flex flex-col items-center justify-center p-20 border-2 border-dashed border-border/50 rounded-2xl bg-muted/5">
                                    <Activity className="h-10 w-10 text-muted-foreground/20 mb-4" />
                                    <h3 className="text-sm font-bold text-muted-foreground">No models found</h3>
                                    <p className="text-xs text-muted-foreground/60 mt-1">Try adjusting your filters or search query.</p>
                                </div>
                            )}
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
        </div>
    )
}
