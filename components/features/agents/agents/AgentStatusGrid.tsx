'use client';

import { cn } from '@/lib/utils';
import { SubAgent } from '@/packages/core/agents/src/types';
import { AgentStatusCard } from './AgentStatusCard';

/**
 * AgentStatusGrid
 * 
 * Single Responsibility: Layout grid of agent status cards
 * Composition: Uses AgentStatusCard as child component
 */

interface AgentStatusGridProps {
    agents: SubAgent[];
    onTriggerAgent?: (agentId: string) => void;
    className?: string;
}

export function AgentStatusGrid({ agents, onTriggerAgent, className }: AgentStatusGridProps) {
    return (
        <div
            data-testid="agent-status-grid"
            className={cn(
                'grid gap-4',
                'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
                className
            )}
        >
            {agents.map((agent) => (
                <AgentStatusCard
                    key={agent.id}
                    agent={agent}
                    onTrigger={onTriggerAgent}
                />
            ))}
        </div>
    );
}
