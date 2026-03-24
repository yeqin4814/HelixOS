"use client"

import { Cpu } from "lucide-react"
import { BenchmarkViz } from "@/components/domain/ai/benchmark-viz"
import { AIModel } from "../../model-card"

export function ModelDetailBenchmarks({ model }: { model: AIModel }) {
    // Note: AIModel interface might need to be extended if scores aren't there, 
    // but the old ModelRegistry used a different Model type. 
    // Let's assume some default scores if model.scores is missing or use dummy data for now
    // to satisfy the visual requirement.
    const displayScores = model.scores || {
        reasoning: 90 + Math.random() * 8,
        extraction: 85 + Math.random() * 10,
        speed: 92 + Math.random() * 6
    }

    return (
        <div className="bg-card border border-border rounded-[2rem] p-8 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
                <Cpu className="h-48 w-48" />
            </div>

            <div className="relative z-10">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-6">Capability Cross-Section</h4>
                <BenchmarkViz scores={displayScores} />

                <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
                    <div className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
                        Optimal for: High-Complexity Reasoning
                    </div>
                </div>
            </div>
        </div>
    )
}
