"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, AlertTriangle, CheckCircle2, XCircle, Clock, Activity, TrendingUp, Database, ChevronDown } from "lucide-react";

interface QualityRule {
    id: string;
    entityId: string;
    fieldId?: string;
    dimension: string;
    ruleName: string;
    ruleExpression: string;
    threshold: number;
    currentScore?: number;
    lastEvaluated?: string;
    status: string;
}

interface Entity {
    id: string;
    name: string;
    apiName: string;
    qualityScore?: number;
    domain?: string;
}

const DIMENSION_CONFIG: Record<string, { icon: typeof ShieldCheck; color: string; bg: string }> = {
    COMPLETENESS: { icon: CheckCircle2, color: "text-blue-500", bg: "bg-blue-500" },
    FRESHNESS: { icon: Clock, color: "text-emerald-500", bg: "bg-emerald-500" },
    VALIDITY: { icon: ShieldCheck, color: "text-purple-500", bg: "bg-purple-500" },
    UNIQUENESS: { icon: Activity, color: "text-cyan-500", bg: "bg-cyan-500" },
    CONSISTENCY: { icon: TrendingUp, color: "text-amber-500", bg: "bg-amber-500" },
    ACCURACY: { icon: CheckCircle2, color: "text-indigo-500", bg: "bg-indigo-500" },
};

function ScoreRing({ score, size = 80, strokeWidth = 6 }: { score: number; size?: number; strokeWidth?: number }) {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;
    const color = score >= 90 ? "#22c55e" : score >= 70 ? "#eab308" : "#ef4444";

    return (
        <div className="relative" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="-rotate-90">
                <circle
                    cx={size / 2} cy={size / 2} r={radius}
                    fill="none" stroke="currentColor" strokeWidth={strokeWidth}
                    className="text-muted/20"
                />
                <motion.circle
                    cx={size / 2} cy={size / 2} r={radius}
                    fill="none" stroke={color} strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold" style={{ color }}>{score}</span>
            </div>
        </div>
    );
}

export function DataQualityDashboard() {
    const [entities, setEntities] = useState<Entity[]>([]);
    const [rules, setRules] = useState<QualityRule[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);

    useEffect(() => {
        async function loadData() {
            try {
                const [entRes, rulesRes] = await Promise.all([
                    fetch('/api/agents/semantic/metadata/entities'),
                    fetch('/api/agents/semantic/metadata/quality')
                ]);
                const entData = await entRes.json();
                const rulesData = await rulesRes.json();
                setEntities(entData.entities || []);
                setRules(rulesData.rules || []);
            } catch (error) {
                console.error("Failed to load quality data:", error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    const entityRules = useMemo(() => {
        if (!selectedEntity) return [];
        return rules.filter(r => r.entityId === selectedEntity.id);
    }, [rules, selectedEntity]);

    const stats = useMemo(() => {
        const passing = rules.filter(r => r.status === 'ACTIVE' && (r.currentScore || 0) >= r.threshold).length;
        const failing = rules.filter(r => r.status === 'FAILING').length;
        const avgScore = entities.length > 0
            ? Math.round(entities.reduce((sum, e) => sum + (e.qualityScore || 0), 0) / entities.length)
            : 0;
        return { passing, failing, total: rules.length, avgScore };
    }, [rules, entities]);

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-sm text-muted-foreground font-medium">Loading Data Quality Dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 overflow-y-auto h-full">
            {/* Summary Cards */}
            <div className="grid grid-cols-4 gap-4 mb-8">
                {[
                    { label: "Avg Quality Score", value: stats.avgScore, suffix: "/100", color: stats.avgScore >= 90 ? "text-emerald-500" : "text-amber-500" },
                    { label: "Total Rules", value: stats.total, suffix: "", color: "text-foreground" },
                    { label: "Rules Passing", value: stats.passing, suffix: "", color: "text-emerald-500" },
                    { label: "Rules Failing", value: stats.failing, suffix: "", color: stats.failing > 0 ? "text-red-500" : "text-emerald-500" },
                ].map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-background/80 backdrop-blur-sm border border-border/50 rounded-xl p-5"
                    >
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">{stat.label}</p>
                        <p className={`text-3xl font-bold ${stat.color}`}>
                            {stat.value}<span className="text-sm text-muted-foreground font-normal">{stat.suffix}</span>
                        </p>
                    </motion.div>
                ))}
            </div>

            {/* Entity Quality Grid */}
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Entity Quality Scores</h3>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {entities.map((entity, i) => {
                    const entRules = rules.filter(r => r.entityId === entity.id);
                    const failingCount = entRules.filter(r => r.status === 'FAILING').length;
                    const isSelected = selectedEntity?.id === entity.id;

                    return (
                        <motion.div
                            key={entity.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 + i * 0.05 }}
                            onClick={() => setSelectedEntity(isSelected ? null : entity)}
                            className={`cursor-pointer bg-background/80 backdrop-blur-sm border rounded-xl p-5 transition-all ${isSelected
                                    ? "border-primary/50 shadow-lg shadow-primary/5 ring-2 ring-primary/10"
                                    : "border-border/50 hover:border-border hover:shadow-md"
                                }`}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Database className="w-4 h-4 text-muted-foreground shrink-0" />
                                        <h4 className="font-semibold text-sm truncate">{entity.name}</h4>
                                    </div>
                                    <p className="text-[10px] font-mono text-muted-foreground">{entity.apiName}</p>
                                    <div className="flex items-center gap-3 mt-3 text-[10px] text-muted-foreground">
                                        <span>{entRules.length} rules</span>
                                        {failingCount > 0 && (
                                            <span className="flex items-center gap-1 text-red-500 font-bold">
                                                <XCircle className="w-3 h-3" /> {failingCount} failing
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <ScoreRing score={entity.qualityScore || 0} />
                            </div>
                            <ChevronDown className={`w-4 h-4 mx-auto mt-2 text-muted-foreground transition-transform ${isSelected ? "rotate-180" : ""}`} />
                        </motion.div>
                    );
                })}
            </div>

            {/* Rule Detail Panel */}
            <AnimatePresence>
                {selectedEntity && entityRules.length > 0 && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="overflow-hidden"
                    >
                        <div className="bg-background/80 backdrop-blur-sm border border-border/50 rounded-xl overflow-hidden">
                            <div className="p-4 border-b border-border/50 flex items-center justify-between">
                                <h3 className="text-sm font-bold">
                                    Quality Rules — <span className="text-primary">{selectedEntity.name}</span>
                                </h3>
                                <span className="text-[10px] text-muted-foreground">
                                    {entityRules.length} rules configured
                                </span>
                            </div>
                            <table className="w-full text-sm">
                                <thead className="bg-muted/30 border-b border-border/50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Dimension</th>
                                        <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Rule</th>
                                        <th className="px-4 py-3 text-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Threshold</th>
                                        <th className="px-4 py-3 text-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Score</th>
                                        <th className="px-4 py-3 text-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Status</th>
                                        <th className="px-4 py-3 text-right text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Last Evaluated</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/50">
                                    {entityRules.map(rule => {
                                        const config = DIMENSION_CONFIG[rule.dimension] || DIMENSION_CONFIG.COMPLETENESS;
                                        const Icon = config.icon;
                                        const isPassing = rule.currentScore !== undefined && rule.currentScore >= rule.threshold;

                                        return (
                                            <tr key={rule.id} className="hover:bg-muted/20 transition-colors">
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <Icon className={`w-4 h-4 ${config.color}`} />
                                                        <span className="text-xs font-medium">{rule.dimension}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-xs text-muted-foreground">{rule.ruleName}</td>
                                                <td className="px-4 py-3 text-center">
                                                    <span className="text-xs font-mono text-muted-foreground">≥ {rule.threshold}%</span>
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    <span className={`text-xs font-bold ${isPassing ? "text-emerald-500" : "text-red-500"
                                                        }`}>
                                                        {rule.currentScore !== undefined ? `${rule.currentScore}%` : "—"}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    {rule.status === 'FAILING' ? (
                                                        <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800">
                                                            <AlertTriangle className="w-2.5 h-2.5" /> FAILING
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                                                            <CheckCircle2 className="w-2.5 h-2.5" /> ACTIVE
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-right text-[10px] text-muted-foreground">
                                                    {rule.lastEvaluated ? new Date(rule.lastEvaluated).toLocaleDateString() : "—"}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
