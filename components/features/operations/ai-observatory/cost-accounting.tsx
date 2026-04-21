"use client"

import { CircleDollarSign, TrendingUp, BarChart3, DatabaseZap } from "lucide-react"

export function CostAccounting() {
    return (
        <div className="h-full flex flex-col pt-4 bg-transparent">
            <div className="mb-8 px-6">
                <h2 className="text-xl font-heading font-black tracking-tight flex items-center gap-3">
                    <CircleDollarSign className="h-6 w-6 text-warning animate-[pulse_4s_infinite]" />
                    Compute & Token Accounting
                </h2>
                <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-widest opacity-70 mt-1">Real-time financial synthesis of LLM infrastructure utilization.</p>
            </div>

            <div className="grid grid-cols-12 gap-6 p-4 overflow-y-auto flex-1 min-h-0">
                {/* Spend Overview */}
                <div className="col-span-12 lg:col-span-4 space-y-4">
                    <div className="p-7 border border-warning/20 bg-warning/5 rounded-3xl relative overflow-hidden backdrop-blur-xl group hover:border-warning/40 transition-all shadow-premium">
                        <TrendingUp className="absolute right-[-15px] bottom-[-15px] h-32 w-32 text-warning/10 group-hover:scale-110 transition-transform" />
                        <h3 className="text-[10px] font-black text-warning uppercase tracking-[0.2em] mb-4 opacity-70">Total Monthly Spend</h3>
                        <div className="text-5xl font-black font-mono text-foreground mb-2">$4,291<span className="text-xl text-muted-foreground/40">.40</span></div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-warning/60 bg-warning/10 w-fit px-3 py-1 rounded-full border border-warning/20">Projected: $6,100 (15% under budget)</p>
                    </div>
                </div>

                {/* Model Breakdown */}
                <div className="col-span-12 lg:col-span-8">
                    <div className="border border-border/50 bg-card/40 rounded-3xl shadow-premium overflow-hidden backdrop-blur-xl">
                        <div className="grid grid-cols-12 gap-4 px-8 py-4 border-b border-border/40 bg-muted/20 text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.15em]">
                            <div className="col-span-4">Base Model</div>
                            <div className="col-span-4">Primary Use Case</div>
                            <div className="col-span-2 text-right">Tokens</div>
                            <div className="col-span-2 text-right">Cost (MTD)</div>
                        </div>
                        <div className="divide-y divide-border/20">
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
        <div className="grid grid-cols-12 gap-4 px-8 py-5 items-center hover:bg-muted/30 transition-all group cursor-default">
            <div className="col-span-4">
                <div className="font-black text-foreground flex items-center gap-3 tracking-tight group-hover:text-warning transition-colors">
                    <div className="p-2 bg-muted/40 rounded-lg border border-border/30 group-hover:border-warning/30 transition-all">
                        <DatabaseZap className="h-4 w-4 text-muted-foreground/40 group-hover:text-warning" />
                    </div>
                    {name}
                </div>
                <div className="text-[10px] text-muted-foreground/30 font-black uppercase tracking-[0.15em] mt-1 pl-11">{provider}</div>
            </div>
            <div className="col-span-4 text-[11px] font-bold text-muted-foreground/60 uppercase tracking-tight">{useCase}</div>
            <div className="col-span-2 text-right font-mono text-sm font-black text-foreground tracking-tighter">{tokens}</div>
            <div className="col-span-2 text-right">
                <div className="font-mono font-black text-foreground text-sm">{cost}</div>
                {percentage > 0 && (
                    <div className="w-full flex justify-end mt-2 items-center gap-2">
                        <div className="flex-1 h-1.5 bg-muted/50 rounded-full overflow-hidden max-w-[50px] border border-border/20">
                            <div role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100} aria-label={`${name} cost share`} className="h-full bg-primary rounded-full shadow-[0_0_8px_rgba(var(--primary),0.5)] transition-all duration-1000" style={{ width: `${percentage}%` }} />
                        </div>
                        <span className="text-[9px] text-muted-foreground/40 font-black uppercase tracking-widest">{percentage}%</span>
                    </div>
                )}
            </div>
        </div>
    )
}
