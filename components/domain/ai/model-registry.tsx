"use client"

import React, { useState, useEffect } from 'react';
import {
    Cpu,
    Zap,
    BarChart3,
    Search,
    Activity,
    BrainCircuit,
    Clock,
    DollarSign,
    Trophy,
    ArrowUpRight,
    TrendingUp,
    Settings2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { BenchmarkViz } from '@/components/domain/ai/benchmark-viz';

// --- Types ---
interface Model {
    id: string;
    name: string;
    provider: string;
    type: 'LLM' | 'SLM' | 'EMBEDDING';
    contextWindow: number;
    costPer1k: number;
    latencyAvg: number;
    scores: {
        reasoning: number;
        extraction: number;
        speed: number;
    };
}

const models: Model[] = [
    {
        id: 'claude-3-7-sonnet',
        name: 'Claude 3.7 Sonnet',
        provider: 'Anthropic',
        type: 'LLM',
        contextWindow: 200000,
        costPer1k: 0.003,
        latencyAvg: 450,
        scores: { reasoning: 98, extraction: 95, speed: 85 }
    },
    {
        id: 'gpt-4o-mini',
        name: 'GPT-4o Mini',
        provider: 'OpenAI',
        type: 'LLM',
        contextWindow: 128000,
        costPer1k: 0.00015,
        latencyAvg: 120,
        scores: { reasoning: 75, extraction: 82, speed: 98 }
    },
    {
        id: 'llama-3-70b',
        name: 'Llama 3 70B',
        provider: 'Meta',
        type: 'LLM',
        contextWindow: 8192,
        costPer1k: 0.0008,
        latencyAvg: 300,
        scores: { reasoning: 85, extraction: 80, speed: 70 }
    }
];

export function ModelRegistry() {
    const [selectedModel, setSelectedModel] = useState(models[0]);
    const [searchQuery, setSearchQuery] = useState("");

    const filteredModels = models.filter(m =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.provider.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-8 pb-12">
            {/* Header Area */}
            <div className="flex items-center justify-between">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                        placeholder="Search models or providers…"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 rounded-xl border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                </div>
                <div className="flex items-center gap-3">
                    <button className="h-10 px-4 rounded-xl border border-border bg-card text-[10px] font-bold uppercase tracking-widest hover:bg-muted transition-all flex items-center gap-2">
                        <Settings2 className="h-4 w-4" /> Global Settings
                    </button>
                    <button className="h-10 px-4 rounded-xl bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all flex items-center gap-2">
                        <Activity className="h-4 w-4" /> Run Benchmark
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-8">
                {/* Left: Model List / Leaderboard */}
                <div className="col-span-12 lg:col-span-5 space-y-4">
                    <div className="flex items-center justify-between px-2">
                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Model Leaderboard</h3>
                        <Trophy className="h-4 w-4 text-yellow-500" />
                    </div>
                    <div className="space-y-2">
                        {filteredModels.map((model, idx) => (
                            <motion.div
                                key={model.id}
                                layoutId={model.id}
                                onClick={() => setSelectedModel(model)}
                                className={`p-4 rounded-2xl border transition-all cursor-pointer group ${selectedModel.id === model.id
                                    ? 'border-primary bg-primary/5 shadow-md'
                                    : 'border-border bg-card hover:border-border/80 hover:bg-muted/30'
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className={`h-10 w-10 rounded-xl flex items-center justify-center border ${idx === 0 ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-600' : 'bg-muted border-border text-muted-foreground'
                                            }`}>
                                            <BrainCircuit className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold">{model.name}</h4>
                                            <p className="text-[10px] text-muted-foreground font-medium">{model.provider} • {model.type}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-xs font-bold font-variant-numeric-tabular-nums text-primary">{model.scores.reasoning}%</span>
                                        <p className="text-[8px] text-muted-foreground uppercase font-bold">Reasoning</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Quick Stats Panel */}
                    <div className="p-6 rounded-3xl border border-border bg-card shadow-sm space-y-6">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Orchestration Pulse</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <span className="text-[10px] text-muted-foreground font-bold uppercase">Today's Traffic</span>
                                <p className="text-2xl font-bold font-heading">1.2M <span className="text-xs text-emerald-500">+12%</span></p>
                            </div>
                            <div className="space-y-1">
                                <span className="text-[10px] text-muted-foreground font-bold uppercase">Avg. Latency</span>
                                <p className="text-2xl font-bold font-heading">245ms</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right: Model Detailed Analysis */}
                <div className="col-span-12 lg:col-span-7 space-y-6">
                    <div className="p-8 rounded-[2rem] border border-border bg-card shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-5">
                            <Cpu className="h-48 w-48" />
                        </div>

                        <div className="relative z-10 flex flex-col h-full">
                            <div className="flex items-start justify-between mb-8">
                                <div>
                                    <span className="px-2 py-1 rounded bg-primary/10 text-primary text-[10px] font-bold uppercase mb-2 inline-block">Model Analysis</span>
                                    <h2 className="text-3xl font-heading font-bold">{selectedModel.name}</h2>
                                    <p className="text-muted-foreground">Certified Performance Metadata</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="text-right">
                                        <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Context Window</p>
                                        <p className="text-xl font-bold font-variant-numeric-tabular-nums">{(selectedModel.contextWindow / 1000).toFixed(0)}k</p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-6 mb-8">
                                <div className="p-4 rounded-2xl bg-muted/50 border border-border">
                                    <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                                        <Clock className="h-4 w-4" />
                                        <span className="text-[10px] font-bold uppercase">Latency</span>
                                    </div>
                                    <p className="text-xl font-bold">{selectedModel.latencyAvg}ms</p>
                                </div>
                                <div className="p-4 rounded-2xl bg-muted/50 border border-border">
                                    <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                                        <DollarSign className="h-4 w-4" />
                                        <span className="text-[10px] font-bold uppercase">Cost / 1k</span>
                                    </div>
                                    <p className="text-xl font-bold">${selectedModel.costPer1k}</p>
                                </div>
                                <div className="p-4 rounded-2xl bg-muted/50 border border-border">
                                    <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                                        <Zap className="h-4 w-4" />
                                        <span className="text-[10px] font-bold uppercase">Throughput</span>
                                    </div>
                                    <p className="text-xl font-bold">120 t/s</p>
                                </div>
                            </div>

                            <div className="flex-1">
                                <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-6">Capability Cross-Section</h4>
                                <BenchmarkViz scores={selectedModel.scores} />
                            </div>

                            <div className="mt-8 pt-8 border-t border-border flex items-center justify-between">
                                <div className="flex items-center gap-2 text-emerald-500 text-xs font-bold">
                                    <TrendingUp className="h-4 w-4" />
                                    <span>Optimal for: Reasoning-Dense Tasks</span>
                                </div>
                                <button className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 group">
                                    View Full Benchmark <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Autonomous Routing Preview */}
                    <div className="p-6 rounded-3xl bg-slate-900 text-slate-100 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                            <Activity className="h-24 w-24" />
                        </div>
                        <div className="relative z-10">
                            <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4">Autonomous Routing Decision</h4>
                            <p className="text-sm italic mb-4">
                                "For task: <span className="text-primary font-bold">Clinical Trial Extraction</span>, I am routing to <span className="text-emerald-400 font-bold">{selectedModel.name}</span> based on Extraction Score dominance (+12% vs avg) and acceptable latency window."
                            </p>
                            <div className="flex gap-2">
                                <span className="px-2 py-1 rounded-md bg-slate-800 text-[8px] font-mono text-slate-400 border border-slate-700">PATTERNS: JSON_EXTRACT</span>
                                <span className="px-2 py-1 rounded-md bg-slate-800 text-[8px] font-mono text-slate-400 border border-slate-700">MODE: QUALITY_FIRST</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
