"use client"

import { AIModel } from "../model-card"
import { ModelDetailHeader } from "./detail-view/detail-header"
import { ModelDetailStrategy } from "./detail-view/detail-strategy"
import { ModelDetailOwnership } from "./detail-view/detail-ownership"
import { ModelDetailData } from "./detail-view/detail-data"
import { ModelDetailBenchmarks } from "./detail-view/detail-benchmarks"
import { ModelDetailGuardrails } from "./detail-view/detail-guardrails"

interface ModelDetailViewProps {
    model: AIModel
}

/**
 * SRP Refactored ModelDetailView
 * 
 * Orchestrates sub-components to provide a comprehensive FAIR registry view.
 */
export function ModelDetailView({ model }: ModelDetailViewProps) {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header Section */}
            <ModelDetailHeader model={model} />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Content Area (Column 1 & 2) */}
                <div className="md:col-span-2 space-y-8">
                    <ModelDetailStrategy model={model} />
                    <ModelDetailBenchmarks model={model} />
                </div>

                {/* Sidebar Context (Column 3) */}
                <div className="space-y-6">
                    <ModelDetailOwnership model={model} />
                    <ModelDetailData model={model} />
                </div>
            </div>

            {/* Bottom Section: Guardrails & Compliance */}
            <ModelDetailGuardrails model={model} />
        </div>
    )
}
