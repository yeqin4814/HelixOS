'use client';

import { cn } from '@/lib/utils';
import { SubAgent, getStatusIndicator } from '@/lib/agents/types';
import { Play, MoreVertical, Activity } from 'lucide-react';

/**
 * AgentStatusCard
 * 
 * Single Responsibility: Display status for one sub-agent
 * Open/Closed: Extensible via props, closed for modification
 */

interface AgentStatusCardProps {
    agent: SubAgent;
    onTrigger?: (agentId: string) => void;
    className?: string;
}

export function AgentStatusCard({ agent, onTrigger, className }: AgentStatusCardProps) {
    const statusColors: Record<SubAgent['status'], string> = {
        active: 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400',
        degraded: 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400',
        error: 'bg-red-500/20 border-red-500/50 text-red-400',
        idle: 'bg-slate-500/20 border-slate-500/50 text-slate-400',
    };

    const dotColors: Record<SubAgent['status'], string> = {
        active: 'bg-emerald-500',
        degraded: 'bg-yellow-500',
        error: 'bg-red-500',
        idle: 'bg-slate-500',
    };

    return (
        <div
            data-testid="agent-status-card"
            className={cn(
                'relative rounded-lg border p-4 transition-all duration-200',
                'bg-card/50 backdrop-blur-sm hover:bg-card/80',
                'border-border/50 hover:border-primary/30',
                className
            )}
        >
            {/* Status Indicator Dot */}
            <div
                data-testid="status-indicator"
                data-status={agent.status}
                className={cn(
                    'absolute top-3 right-3 h-2.5 w-2.5 rounded-full',
                    dotColors[agent.status],
                    agent.status === 'active' && 'animate-pulse'
                )}
            />

            {/* Agent Icon & Name */}
            <div className="flex items-start gap-3 mb-3">
                <div className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-lg border',
                    statusColors[agent.status]
                )}>
                    <Activity aria-hidden="true" className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm text-foreground truncate">
                        {agent.name}
                    </h3>
                    <p className="text-xs text-muted-foreground truncate">
                        {agent.role}
                    </p>
                </div>
            </div>

            {/* Status Badge */}
            <div className={cn(
                'inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium',
                statusColors[agent.status]
            )}>
                <span>{getStatusIndicator(agent.status)}</span>
                <span className="capitalize">{agent.status}</span>
            </div>

            {/* Footer: Version & Actions */}
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-border/30">
                <span
                    data-testid="agent-version"
                    className="text-[10px] font-mono text-muted-foreground"
                >
                    v{agent.version}
                </span>

                <div className="flex items-center gap-1">
                    <button
                        onClick={() => onTrigger?.(agent.id)}
                        className={cn(
                            'flex items-center gap-1 px-2 py-1 rounded text-xs',
                            'bg-primary/10 hover:bg-primary/20 text-primary',
                            'transition-colors duration-150',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1'
                        )}
                        aria-label={`Trigger ${agent.name}`}
                    >
                        <Play aria-hidden="true" className="h-3 w-3" />
                        <span>Trigger</span>
                    </button>

                    <button
                        className="p-1 rounded hover:bg-muted/50 text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        aria-label="More options"
                    >
                        <MoreVertical aria-hidden="true" className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
