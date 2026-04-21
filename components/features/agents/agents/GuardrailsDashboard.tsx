'use client';

import { cn } from '@/lib/utils';
import { GuardrailRule } from '@/packages/core/agents/src/types';
import { Shield, ShieldAlert, ShieldCheck, AlertTriangle, ToggleLeft, ToggleRight } from 'lucide-react';

/**
 * GuardrailsDashboard
 * 
 * Single Responsibility: Display and manage guardrail rules
 * Shows rule status, violations, and toggle controls
 */

interface GuardrailsDashboardProps {
    rules: GuardrailRule[];
    onToggleRule?: (ruleId: string, enabled: boolean) => void;
    className?: string;
}

const severityConfig = {
    critical: {
        icon: ShieldAlert,
        color: 'text-red-400 border-red-500/50 bg-red-500/10',
        badge: 'bg-red-500/20 text-red-400',
    },
    warning: {
        icon: AlertTriangle,
        color: 'text-yellow-400 border-yellow-500/50 bg-yellow-500/10',
        badge: 'bg-yellow-500/20 text-yellow-400',
    },
    info: {
        icon: Shield,
        color: 'text-blue-400 border-blue-500/50 bg-blue-500/10',
        badge: 'bg-blue-500/20 text-blue-400',
    },
};

export function GuardrailsDashboard({ rules, onToggleRule, className }: GuardrailsDashboardProps) {
    const totalViolations = rules.reduce((sum, r) => sum + r.violations, 0);
    const enabledRules = rules.filter((r) => r.enabled).length;

    return (
        <div
            data-testid="guardrails-tab-content"
            className={cn('space-y-4', className)}
        >
            {/* Summary Stats */}
            <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-lg border border-border/50 bg-card/30">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Active Rules</p>
                    <p className="text-2xl font-bold text-foreground">{enabledRules}/{rules.length}</p>
                </div>
                <div className="p-4 rounded-lg border border-border/50 bg-card/30">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Total Violations</p>
                    <p className="text-2xl font-bold text-red-400">{totalViolations}</p>
                </div>
                <div className="p-4 rounded-lg border border-border/50 bg-card/30">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Approval Required</p>
                    <p className="text-2xl font-bold text-foreground">
                        {rules.filter((r) => r.requiresApproval).length}
                    </p>
                </div>
            </div>

            {/* Rules List */}
            <div className="space-y-2">
                {rules.map((rule) => {
                    const config = severityConfig[rule.severity];
                    const SeverityIcon = config.icon;

                    return (
                        <div
                            key={rule.id}
                            data-testid="guardrail-rule"
                            className={cn(
                                'flex items-center gap-4 p-4 rounded-lg border',
                                'bg-card/30 backdrop-blur-sm',
                                rule.enabled ? 'border-border/50' : 'border-border/30 opacity-60'
                            )}
                        >
                            {/* Severity Icon */}
                            <div className={cn(
                                'flex h-10 w-10 items-center justify-center rounded-lg border',
                                config.color
                            )}>
                                <SeverityIcon className="h-5 w-5" />
                            </div>

                            {/* Rule Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-medium text-sm text-foreground">
                                        {rule.name}
                                    </span>
                                    <span className={cn(
                                        'px-1.5 py-0.5 rounded text-[10px] font-medium uppercase',
                                        config.badge
                                    )}>
                                        {rule.severity}
                                    </span>
                                    {rule.requiresApproval && (
                                        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium uppercase bg-purple-500/20 text-purple-400">
                                            Approval
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs text-muted-foreground truncate">
                                    {rule.description}
                                </p>
                            </div>

                            {/* Violations Count */}
                            {rule.violations > 0 && (
                                <div className="text-right">
                                    <span className="text-lg font-bold text-red-400">{rule.violations}</span>
                                    <p className="text-[10px] text-muted-foreground">violations</p>
                                </div>
                            )}

                            {/* Toggle */}
                            <button
                                onClick={() => onToggleRule?.(rule.id, !rule.enabled)}
                                className="text-muted-foreground hover:text-foreground transition-colors"
                                aria-label={`${rule.enabled ? 'Disable' : 'Enable'} ${rule.name}`}
                            >
                                {rule.enabled ? (
                                    <ToggleRight className="h-8 w-8 text-emerald-400" />
                                ) : (
                                    <ToggleLeft className="h-8 w-8" />
                                )}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
