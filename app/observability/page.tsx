"use client"

import { ActivitySquare } from "lucide-react"
import { MetricStream } from "@/components/domain/operations/observability/metric-stream"
import { CleansingQueue } from "@/components/domain/operations/observability/cleansing-queue"
import { HealthScorecard } from "@/components/domain/operations/observability/health-scorecard"

export default function ObservabilityPage() {
    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-heading font-black tracking-tight flex items-center gap-3 text-slate-900 dark:text-slate-100">
                        <ActivitySquare className="h-8 w-8 text-indigo-500" />
                        Data Observability Engine
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-2 font-medium">Continuous data health monitoring, alert thresholds, and automated cleansing queues.</p>
                </div>

                {/* Rollup Metrics */}
                <div className="flex gap-4">
                    <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-100/50 rounded-xl p-3 px-4 flex items-center gap-4">
                        <div className="p-2 bg-rose-100 rounded-lg text-rose-600 dark:text-rose-400">
                            <ActivitySquare className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="text-2xl font-black text-rose-950 font-mono leading-none">3</div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-rose-600/80 mt-1">Threshold Breaches</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 overflow-hidden">
                <div className="col-span-2 flex flex-col gap-6 overflow-hidden pr-2">
                    <div className="flex-1 overflow-hidden">
                        <MetricStream />
                    </div>
                </div>
                <div className="flex flex-col gap-6 overflow-hidden pl-2 border-l border-slate-200 dark:border-slate-700 h-full">
                    <div className="flex-1 overflow-hidden min-h-0">
                        <HealthScorecard />
                    </div>
                    <div className="flex-1 overflow-hidden min-h-0">
                        <CleansingQueue />
                    </div>
                </div>
            </div>
        </div>
    )
}
