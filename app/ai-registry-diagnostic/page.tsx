"use client"

import React from "react"
import { ModelCard } from "@/components/domain/model-card"
import { FacetedFilter } from "@/components/domain/faceted-filter"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Plus, Filter, Activity, Loader2, ShieldCheck, ShieldAlert, Sparkles, LayoutDashboard } from "lucide-react"
import { PageHeader } from "@/components/ui/page-header"
import { verifyModelComplianceAction } from "@/lib/actions/model-actions"

const MOCK_MODELS: any[] = [
    {
        id: "AI-001",
        name: "Clinical Recruit Predictor",
        version: "2.4.0",
        purpose: "Patient identification for stage III oncology trials.",
        riskLevel: "High",
        status: "Production",
        driftScore: 0.12,
        complianceStatus: "Compliant"
    }
]

export default function AIRegistryDiagnosticPage() {
    return (
        <div className="flex h-full flex-col p-6">
            <PageHeader
                title="AI Governance Registry (Diagnostic)"
                description="If you see this, the logic is fine but the /ai-registry path is broken."
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {MOCK_MODELS.map(m => (
                    <ModelCard key={m.id} model={m} />
                ))}
            </div>
        </div>
    )
}
