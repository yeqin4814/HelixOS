"use client"

import { ModelCard } from "@/components/domain/model-card"
import { FacetedFilter } from "@/components/domain/faceted-filter"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Plus, Filter } from "lucide-react"

const MOCK_MODELS = [
    {
        id: "AI-001",
        name: "Clinical Trial Recruit Predictor",
        version: "2.1.0",
        purpose: "Predicts patient enrollment rates for Phase III oncology trials based on site demographics.",
        riskLevel: "High" as const,
        status: "Production" as const,
        driftScore: 2.1,
        complianceStatus: "Compliant" as const,
        trainingData: "Global Site History 2018-2023"
    },
    {
        id: "AI-002",
        name: "Commercial Sales Forecasting",
        version: "1.0.4",
        purpose: "Quarterly sales revenue prediction for cardiovascular portfolio.",
        riskLevel: "Medium" as const,
        status: "Production" as const,
        driftScore: 4.5,
        complianceStatus: "Review Needed" as const,
        trainingData: "CRM & Claims Data"
    },
    {
        id: "AI-003",
        name: "R&D Molecule Candidate Screener",
        version: "0.9.0-beta",
        purpose: "Early stage compound screening for toxicity prediction.",
        riskLevel: "High" as const,
        status: "Development" as const,
        driftScore: 0,
        complianceStatus: "Non-Compliant" as const,
        trainingData: "ChEMBL & Internal Labs"
    },
    {
        id: "AI-004",
        name: "Patient Support Chatbot Agent",
        version: "3.2.1",
        purpose: "LLM-driven FAQ agent for patient support program portal.",
        riskLevel: "Medium" as const,
        status: "Production" as const,
        driftScore: 1.2,
        complianceStatus: "Compliant" as const,
        trainingData: "Approved Medical FAQs"
    },
    {
        id: "AI-005",
        name: "Inventory Optimization Model",
        version: "1.1.0",
        purpose: "Supply chain stock level optimization for manufacturing sites.",
        riskLevel: "Low" as const,
        status: "Staging" as const,
        driftScore: 0.8,
        complianceStatus: "Compliant" as const,
        trainingData: "ERP Logistics Data"
    }
]

export default function AIRegistryPage() {
    return (
        <div className="flex h-[calc(100vh-4rem)] flex-col gap-6">
            <div className="flex items-center justify-between border-b pb-4">
                <div>
                    <h1 className="text-3xl font-heading font-bold text-foreground">AI Governance Registry</h1>
                    <p className="text-muted-foreground">Catalog, monitor, and govern AI models and autonomous agents.</p>
                </div>
                <Button className="gap-2">
                    <Plus className="h-4 w-4" /> Register Model
                </Button>
            </div>

            <div className="flex flex-1 gap-6 overflow-hidden">
                <aside className="w-64 flex-shrink-0 overflow-y-auto pr-4">
                    <div className="space-y-6">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search models..." className="pl-9" />
                        </div>
                        <FacetedFilter
                            title="Risk Level"
                            options={[
                                { label: "High Risk", value: "high", count: 8 },
                                { label: "Medium Risk", value: "medium", count: 12 },
                                { label: "Low Risk", value: "low", count: 24 },
                            ]}
                        />
                        <FacetedFilter
                            title="Lifecycle Status"
                            options={[
                                { label: "Production", value: "prod", count: 15 },
                                { label: "Staging", value: "staging", count: 4 },
                                { label: "Development", value: "dev", count: 8 },
                                { label: "Retiring", value: "retiring", count: 1 },
                            ]}
                        />
                        <FacetedFilter
                            title="Compliance"
                            options={[
                                { label: "Compliant", value: "compliant", count: 22 },
                                { label: "Review Needed", value: "review", count: 3 },
                                { label: "Non-Compliant", value: "non_compliant", count: 1 },
                            ]}
                        />
                    </div>
                </aside>

                <div className="flex-1 overflow-y-auto pb-10">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                        {MOCK_MODELS.map((model) => (
                            <ModelCard key={model.id} model={model} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
