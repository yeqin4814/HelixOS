import { type LucideIcon, BrainCircuit, ShieldCheck } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const Edit3Icon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
);

export type AgentPersonaType = 'lex' | 'provost' | 'scrivener' | 'mediator';

export interface AgentConfig {
    icon: LucideIcon | React.FC<{ className?: string }>;
    color: string;
    bg: string;
    label: string;
}

export const AGENT_CONFIGS: Record<AgentPersonaType, AgentConfig> = {
    lex: { icon: BrainCircuit, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20", label: "Lexicographer" },
    provost: { icon: ShieldCheck, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-900/20", label: "Provost" },
    scrivener: { icon: Edit3Icon, color: "text-indigo-500", bg: "bg-indigo-50 dark:bg-indigo-900/20", label: "Scrivener" },
    mediator: { icon: ShieldCheck, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-900/20", label: "Mediator" }
};

interface AgentBadgeProps {
    type: AgentPersonaType;
    thought: string;
}

/**
 * Agent Badge System for In-Situ Enrichment (Phase 1)
 */
export const AgentBadge = ({ type, thought }: AgentBadgeProps) => {
    const config = AGENT_CONFIGS[type];
    const Icon = config.icon;

    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <motion.div 
                        whileHover={{ scale: 1.15, rotate: 5 }}
                        whileTap={{ scale: 0.95 }}
                        className={cn(
                            "p-2 rounded-xl cursor-help shadow-sm border border-transparent hover:border-slate-200 dark:hover:border-white/10 transition-all",
                            config.bg
                        )}
                    >
                        <Icon className={cn("h-4 w-4", config.color)} />
                    </motion.div>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs p-3">
                    <div className="flex items-center gap-2 mb-1">
                        <Icon className={`h-3 w-3 ${config.color}`} />
                        <span className="text-xs font-bold uppercase tracking-wider">{config.label}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">"{thought}"</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
};
