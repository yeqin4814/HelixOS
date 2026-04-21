'use client';

import { cn } from '@/lib/utils';
import { TaskQueueItem } from '@/packages/core/agents/src/types';
import { Clock, CheckCircle2, XCircle, Loader2, ArrowRight } from 'lucide-react';

/**
 * OrchestrationTimeline
 * 
 * Single Responsibility: Visualize task execution timeline
 * Shows task dependencies and execution flow
 */

interface OrchestrationTimelineProps {
    tasks: TaskQueueItem[];
    className?: string;
}

const statusIcons = {
    pending: Clock,
    running: Loader2,
    complete: CheckCircle2,
    failed: XCircle,
};

const statusColors = {
    pending: 'text-slate-400 border-slate-500/30',
    running: 'text-blue-400 border-blue-500/50 animate-pulse',
    complete: 'text-emerald-400 border-success/50',
    failed: 'text-red-400 border-red-500/50',
};

const priorityColors = {
    high: 'bg-red-500/20 text-red-400',
    normal: 'bg-blue-500/20 text-blue-400',
    low: 'bg-slate-500/20 text-slate-400',
};

export function OrchestrationTimeline({ tasks, className }: OrchestrationTimelineProps) {
    // Group tasks by status for timeline view
    const sortedTasks = [...tasks].sort((a, b) => {
        const statusOrder = { running: 0, pending: 1, complete: 2, failed: 3 };
        return statusOrder[a.status] - statusOrder[b.status];
    });

    return (
        <div
            data-testid="orchestration-timeline"
            className={cn('space-y-3', className)}
        >
            {sortedTasks.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                    <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No tasks in queue</p>
                </div>
            ) : (
                sortedTasks.map((task, index) => {
                    const StatusIcon = statusIcons[task.status];
                    const hasDependency = task.dependsOn && task.dependsOn.length > 0;

                    return (
                        <div
                            key={task.id}
                            className={cn(
                                'flex items-center gap-3 p-3 rounded-lg border',
                                'bg-card/30 backdrop-blur-sm',
                                statusColors[task.status]
                            )}
                        >
                            {/* Status Icon */}
                            <div className={cn(
                                'flex h-8 w-8 items-center justify-center rounded-full border',
                                statusColors[task.status]
                            )}>
                                <StatusIcon className={cn(
                                    'h-4 w-4',
                                    task.status === 'running' && 'animate-spin'
                                )} />
                            </div>

                            {/* Task Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <span className="font-medium text-sm text-foreground truncate">
                                        {task.name}
                                    </span>
                                    <span className={cn(
                                        'px-1.5 py-0.5 rounded text-[10px] font-medium uppercase',
                                        priorityColors[task.priority]
                                    )}>
                                        {task.priority}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <span>Agent: {task.agentId}</span>
                                    {hasDependency && (
                                        <>
                                            <ArrowRight className="h-3 w-3" />
                                            <span>Depends on: {task.dependsOn?.join(', ')}</span>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Timestamp */}
                            <div className="text-right text-xs text-muted-foreground">
                                {task.status === 'complete' && task.completedAt && (
                                    <span>Completed {formatTime(task.completedAt)}</span>
                                )}
                                {task.status === 'running' && task.startedAt && (
                                    <span>Started {formatTime(task.startedAt)}</span>
                                )}
                                {task.status === 'pending' && (
                                    <span>Queued {formatTime(task.createdAt)}</span>
                                )}
                            </div>
                        </div>
                    );
                })
            )}
        </div>
    );
}

function formatTime(date: Date): string {
    return new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    }).format(date);
}
