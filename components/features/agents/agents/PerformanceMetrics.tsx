'use client';

import { cn } from '@/lib/utils';
import { PerformanceMetric } from '@/packages/core/agents/src/types';
import { Gauge, Zap, AlertOctagon, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';

/**
 * PerformanceMetrics
 * 
 * Single Responsibility: Display operational KPIs for agents
 * Shows latency, throughput, error rate, and cost metrics
 */

interface PerformanceMetricsProps {
    metrics: PerformanceMetric[];
    className?: string;
}

export function PerformanceMetrics({ metrics, className }: PerformanceMetricsProps) {
    // Aggregate metrics across all agents
    const aggregated = metrics.reduce(
        (acc, m) => ({
            avgLatency: acc.avgLatency + m.latencyMs / metrics.length,
            totalThroughput: acc.totalThroughput + m.throughput,
            avgErrorRate: acc.avgErrorRate + m.errorRate / metrics.length,
            totalCost: acc.totalCost + m.costPerExecution,
            totalTokens: acc.totalTokens + m.tokenUsage,
        }),
        { avgLatency: 0, totalThroughput: 0, avgErrorRate: 0, totalCost: 0, totalTokens: 0 }
    );

    const kpiCards = [
        {
            id: 'latency',
            label: 'Avg Latency',
            value: `${aggregated.avgLatency.toFixed(0)}ms`,
            icon: Gauge,
            trend: (aggregated.avgLatency < 500 ? 'good' : aggregated.avgLatency < 1000 ? 'warning' : 'bad') as 'good' | 'warning' | 'bad' | 'neutral',
            trendIcon: aggregated.avgLatency < 500 ? TrendingDown : TrendingUp,
        },
        {
            id: 'throughput',
            label: 'Throughput',
            value: `${aggregated.totalThroughput.toFixed(0)}/hr`,
            icon: Zap,
            trend: 'good' as const,
            trendIcon: TrendingUp,
        },
        {
            id: 'error-rate',
            label: 'Error Rate',
            value: `${aggregated.avgErrorRate.toFixed(1)}%`,
            icon: AlertOctagon,
            trend: (aggregated.avgErrorRate < 1 ? 'good' : aggregated.avgErrorRate < 5 ? 'warning' : 'bad') as 'good' | 'warning' | 'bad' | 'neutral',
            trendIcon: aggregated.avgErrorRate < 5 ? TrendingDown : TrendingUp,
        },
        {
            id: 'cost',
            label: 'Total Cost',
            value: `$${aggregated.totalCost.toFixed(2)}`,
            icon: DollarSign,
            trend: 'neutral' as const,
            trendIcon: TrendingUp,
        },
    ];


    const trendColors = {
        good: 'text-emerald-400',
        warning: 'text-yellow-400',
        bad: 'text-red-400',
        neutral: 'text-slate-400',
    };

    return (
        <div
            data-testid="performance-tab-content"
            className={cn('space-y-6', className)}
        >
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {kpiCards.map((kpi) => (
                    <div
                        key={kpi.id}
                        data-testid={`metric-${kpi.id}`}
                        className={cn(
                            'p-4 rounded-lg border border-border/50',
                            'bg-card/30 backdrop-blur-sm'
                        )}
                    >
                        <div className="flex items-center justify-between mb-2">
                            <kpi.icon className="h-5 w-5 text-muted-foreground" />
                            <kpi.trendIcon className={cn('h-4 w-4', trendColors[kpi.trend])} />
                        </div>
                        <p className="text-2xl font-bold text-foreground">{kpi.value}</p>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">
                            {kpi.label}
                        </p>
                    </div>
                ))}
            </div>

            {/* Per-Agent Breakdown */}
            <div className="rounded-lg border border-border/50 bg-card/30 overflow-hidden">
                <div className="px-4 py-3 border-b border-border/50 bg-muted/20">
                    <h3 className="text-sm font-semibold text-foreground">Per-Agent Performance</h3>
                </div>
                <div className="divide-y divide-border/30">
                    {metrics.map((metric) => (
                        <div
                            key={metric.agentId}
                            className="flex items-center justify-between px-4 py-3"
                        >
                            <span className="text-sm font-medium text-foreground capitalize">
                                {metric.agentId.replace(/-/g, ' ')}
                            </span>
                            <div className="flex items-center gap-6 text-xs text-muted-foreground">
                                <span>{metric.latencyMs}ms</span>
                                <span>{metric.throughput}/hr</span>
                                <span className={cn(
                                    metric.errorRate < 1 ? 'text-emerald-400' :
                                        metric.errorRate < 5 ? 'text-yellow-400' : 'text-red-400'
                                )}>
                                    {metric.errorRate.toFixed(1)}% err
                                </span>
                                <span>${metric.costPerExecution.toFixed(3)}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Token Usage */}
            <div className="p-4 rounded-lg border border-border/50 bg-card/30">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Total Token Usage</p>
                        <p className="text-2xl font-bold text-foreground">
                            {aggregated.totalTokens.toLocaleString()}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-muted-foreground">Estimated Cost</p>
                        <p className="text-lg font-semibold text-foreground">
                            ${(aggregated.totalTokens * 0.00001).toFixed(2)}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
