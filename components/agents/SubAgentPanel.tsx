'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import {
    SubAgent,
    TaskQueueItem,
    GuardrailRule,
    PerformanceMetric
} from '@/lib/agents/types';
import { AgentStatusGrid } from './AgentStatusGrid';
import { OrchestrationTimeline } from './OrchestrationTimeline';
import { GuardrailsDashboard } from './GuardrailsDashboard';
import { PerformanceMetrics } from './PerformanceMetrics';
import { LayoutGrid, ListTodo, Shield, Activity, Bot } from 'lucide-react';

/**
 * SubAgentPanel
 * 
 * Single Responsibility: Orchestrate all sub-agent UI components
 * Composition: Composes child components via tabs
 * Open/Closed: Extensible via tab configuration
 */

export interface SubAgentPanelProps {
    agentName: string;
    agentId: string;
    domain: string;
    subAgents: SubAgent[];
    tasks?: TaskQueueItem[];
    guardrails?: GuardrailRule[];
    metrics?: PerformanceMetric[];
    onTriggerAgent?: (agentId: string) => void;
    onToggleGuardrail?: (ruleId: string, enabled: boolean) => void;
    className?: string;
}

type TabId = 'overview' | 'tasks' | 'guardrails' | 'performance';

const tabs: { id: TabId; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'tasks', label: 'Tasks', icon: ListTodo },
    { id: 'guardrails', label: 'Guardrails', icon: Shield },
    { id: 'performance', label: 'Performance', icon: Activity },
];

export function SubAgentPanel({
    agentName,
    agentId,
    domain,
    subAgents,
    tasks = [],
    guardrails = [],
    metrics = [],
    onTriggerAgent,
    onToggleGuardrail,
    className,
}: SubAgentPanelProps) {
    const [activeTab, setActiveTab] = useState<TabId>('overview');

    // Count active/degraded/error agents for header
    const statusCounts = subAgents.reduce(
        (acc, agent) => {
            acc[agent.status] = (acc[agent.status] || 0) + 1;
            return acc;
        },
        {} as Record<string, number>
    );

    return (
        <div
            data-testid="sub-agent-panel"
            className={cn(
                'rounded-xl border border-border/50 bg-card/20 backdrop-blur-sm overflow-hidden',
                className
            )}
        >
            {/* Panel Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border/30 bg-muted/10">
                <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
                        <Bot className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-foreground">{agentName}</h2>
                        <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider">
                            {domain} • {subAgents.length} Sub-Agents
                        </p>
                    </div>
                </div>

                {/* Status Summary */}
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-xs">
                        {statusCounts.active > 0 && (
                            <span className="flex items-center gap-1 text-emerald-400">
                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                {statusCounts.active} Active
                            </span>
                        )}
                        {statusCounts.idle > 0 && (
                            <span className="flex items-center gap-1 text-slate-400">
                                <span className="h-2 w-2 rounded-full bg-slate-500" />
                                {statusCounts.idle} Idle
                            </span>
                        )}
                        {statusCounts.error > 0 && (
                            <span className="flex items-center gap-1 text-red-400">
                                <span className="h-2 w-2 rounded-full bg-red-500" />
                                {statusCounts.error} Error
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex border-b border-border/30 bg-muted/5">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        role="tab"
                        aria-selected={activeTab === tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                            'flex items-center gap-2 px-5 py-3 text-sm font-medium transition-colors',
                            'border-b-2 -mb-[1px]',
                            activeTab === tab.id
                                ? 'border-primary text-foreground bg-muted/10'
                                : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/5'
                        )}
                    >
                        <tab.icon className="h-4 w-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="p-6">
                {activeTab === 'overview' && (
                    <div data-testid="overview-tab-content">
                        <AgentStatusGrid
                            agents={subAgents}
                            onTriggerAgent={onTriggerAgent}
                        />
                    </div>
                )}

                {activeTab === 'tasks' && (
                    <div data-testid="tasks-tab-content">
                        <OrchestrationTimeline tasks={tasks} />
                    </div>
                )}

                {activeTab === 'guardrails' && (
                    <GuardrailsDashboard
                        rules={guardrails}
                        onToggleRule={onToggleGuardrail}
                    />
                )}

                {activeTab === 'performance' && (
                    <PerformanceMetrics metrics={metrics} />
                )}
            </div>
        </div>
    );
}
