import { Button } from "@/components/atomic/button"

export function ScenarioContent({ onBack }: { onBack: () => void }) {
    const scenarios = [
        { id: "v1", name: "Stringent Inclusion", description: "Narrow population focus to minimize confounding.", highlight: "Highest Bias Protection" },
        { id: "v2", name: "Relaxed Criteria", description: "Broad population to maximize real-world feasibility.", highlight: "Maximum Feasibility" },
        { id: "v3", name: "Adaptive Biomarker", description: "Sub-group stratification based on genetic markers.", highlight: "Best Regulatory Fit" },
        { id: "v4", name: "Longitudinal Focus", description: "Extended follow-up with conservative censoring.", highlight: "Long-term Durability" },
        { id: "v5", name: "Real-World Integration", description: "Leverages EHR-native proxies for secondary endpoints.", highlight: "Efficient Data Flow" },
    ]

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-[#1E293B]">Multi-Path Scenario Selection</h2>
                    <p className="text-[#64748B]">Review and select the most appropriate protocol design for your study.</p>
                </div>
                <Button variant="outline" onClick={onBack}>
                    Back to Canvas
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {scenarios.map((scenario) => (
                    <div key={scenario.id} className="group relative bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-6 transition-all hover:border-[#006A9E] hover:shadow-lg">
                        <div className="flex items-start justify-between mb-4">
                            <span className="px-2 py-1 bg-blue-50 text-blue-600 text-xs font-semibold rounded uppercase tracking-wider">
                                {scenario.id}
                            </span>
                            <div className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                        </div>
                        <h3 className="text-lg font-bold text-[#1E293B] mb-2">{scenario.name}</h3>
                        <p className="text-sm text-[#64748B] mb-6 leading-relaxed">
                            {scenario.description}
                        </p>
                        <div className="mt-auto pt-4 border-t border-[#E2E8F0]">
                            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                {scenario.highlight}
                            </span>
                        </div>
                        <Button className="mt-4 w-full bg-card border border-[#E2E8F0] text-[#1E293B] hover:bg-[#006A9E] hover:text-white transition-colors">
                            Select Scenario
                        </Button>
                    </div>
                ))}
            </div>
        </div>
    )
}
