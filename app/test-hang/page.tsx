"use client";
import React from "react"
import { PageHeader } from "@/components/ui/page-header"
import { ModelCard } from "@/components/domain/model-card"
import { FacetedFilter } from "@/components/domain/faceted-filter"
import { Search, Plus, Activity, Database } from "lucide-react"

const MOCK_MODELS: any[] = [
    {
        id: "AI-001",
        name: "Clinical Recruit Predictor",
        version: "2.4.0",
        purpose: "Patient identification for stage III oncology trials.",
        riskLevel: "High",
        status: "Production",
        driftScore: 0.12,
        complianceStatus: "Compliant",
        trainingData: "Patient Records"
    }
]

export default function TestPage() {
    return (
        <div className="p-8">
            <PageHeader title="Test Page" />
            <FacetedFilter title="Risk" options={[{ label: "High", value: "high" }]} />
            <div className="grid grid-cols-1 gap-4 mt-8">
                <ModelCard model={MOCK_MODELS[0]} />
            </div>
            <h1>Server is responsive with ModelCard</h1>
        </div>
    )
}
