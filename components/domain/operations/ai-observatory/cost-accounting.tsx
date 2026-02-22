"use client"

import { CircleDollarSign, TrendingUp, BarChart3, DatabaseZap } from "lucide-react"

export function CostAccounting() {
    return (
        <div className="h-full flex flex-col pt-2">
            <div className="mb-6 px-4">
                <h2 className="text-xl font-heading font-black tracking-tight text-slate-900 flex items-center gap-2">
                    <CircleDollarSign className="h-5 w-5 text-amber-500" />
                    Compute & Token Accounting
                </h2>
                <p className="text-sm text-slate-500 font-medium">Real-time financial tracking of LLM API spends across autonomous agents.</p>
            </div>

            <div className="grid grid-cols-12 gap-6 p-4">
                {/* Spend Overview */}
                <div className="col-span-12 lg:col-span-4 space-y-4">
                    <div className="p-5 border border-amber-100 bg-amber-50/50 rounded-xl relative overflow-hidden">
                        <TrendingUp className="absolute right-[-10px] bottom-[-10px] h-24 w-24 text-amber-500/10" />
                        <h3 className="text-[10px] font-bold text-amber-600 uppercase tracking-wider mb-2">Total Monthly Spend</h3>
                        <div className="text-4xl font-black font-mono text-amber-950 mb-1">$4,291<span className="text-lg text-amber-600/60">.40</span></div>
                        <p className="text-xs font-medium text-amber-700/80">Projected: $6,100 (15% under budget)</p>
                    </div>
                </div>

                {/* Model Breakdown */}
                <div className="col-span-12 lg:col-span-8">
                    <div className="border border-slate-200 bg-white rounded-xl shadow-sm overflow-hidden">
                        <div className="grid grid-cols-12 gap-4 px-6 py-3 border-b border-slate-100 bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                            <div className="col-span-4">Base Model</div>
                            <div className="col-span-3">Primary Use Case</div>
                            <div className="col-span-3 text-right">Tokens Processed</div>
                            <div className="col-span-2 text-right">Cost (MTD)</div>
                        </div>
                        <div className="divide-y divide-slate-100">
                            <ModelRow
                                name="GPT-4 Turbo"
                                provider="OpenAI"
                                useCase="Complex Reasoning & Synthesis"
                                tokens="42.8M"
                                cost="$1,284.00"
                                percentage={30}
                            />
                            <ModelRow
                                name="Claude 3.5 Sonnet"
                                provider="Anthropic"
                                useCase="Code Gen & Triage Analysis"
                                tokens="118.2M"
                                cost="$1,773.00"
                                percentage={41}
                            />
                            <ModelRow
                                name="Llama 3 (8B)"
                                provider="Local Infrastructure"
                                useCase="High-volume Log Classification"
                                tokens="450.5M"
                                cost="$0.00"
                                percentage={0}
                            />
                            <ModelRow
                                name="Gemini 1.5 Pro"
                                provider="Google Cloud"
                                useCase="Multimodal Extraction"
                                tokens="64.1M"
                                cost="$1,234.40"
                                percentage={29}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

interface ModelRowProps {
    name: string;
    provider: string;
    useCase: string;
    tokens: string;
    cost: string;
    percentage: number;
}

function ModelRow({ name, provider, useCase, tokens, cost, percentage }: ModelRowProps) {
    return (
        <div className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-slate-50 transition-colors">
            <div className="col-span-4">
                <div className="font-bold text-slate-900 flex items-center gap-2">
                    <DatabaseZap className="h-4 w-4 text-slate-400" />
                    {name}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">{provider}</div>
            </div>
            <div className="col-span-3 text-xs font-medium text-slate-600">{useCase}</div>
            <div className="col-span-3 text-right font-mono text-sm text-slate-500">{tokens}</div>
            <div className="col-span-2 text-right">
                <div className="font-mono font-bold text-slate-900">{cost}</div>
                {percentage > 0 && (
                    <div className="w-full flex justify-end mt-1.5 align-middle items-center gap-2">
                        <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden max-w-[40px]">
                            <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${percentage}%` }} />
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">{percentage}%</span>
                    </div>
                )}
            </div>
        </div>
    )
}
