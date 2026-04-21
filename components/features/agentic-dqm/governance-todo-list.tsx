"use client";

import { CheckCircle2, Circle, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/atomic/button";
import { Badge } from "@/components/atomic/badge";
import { MOCK_TASKS, MOCK_DATASETS } from "@/packages/core/agents/src/agentic-dqm/data/mocks";
import { cn } from "@/lib/utils";

interface GovernanceTodoListProps {
    onTaskAction: (datasetId: string, actionType: string) => void;
}

export function GovernanceTodoList({ onTaskAction }: GovernanceTodoListProps) {
    return (
        <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider px-1">My Governance Tasks</h3>
            <div className="space-y-2">
                {MOCK_TASKS.map((task) => {
                    const dataset = MOCK_DATASETS.find(d => d.id === task.datasetId);
                    const isCritical = task.priority === 'Critical' || task.priority === 'High';

                    return (
                        <div key={task.id} className="group bg-white dark:bg-slate-900 rounded-lg p-2.5 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors">
                            <div className="flex items-start gap-3">
                                <div className={cn("mt-1", isCritical ? "text-red-500" : "text-slate-400")}>
                                    {isCritical ? <Clock className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-tight">
                                        {task.title}
                                    </p>
                                    <div className="flex items-center gap-2 mt-2">
                                        <Badge variant="secondary" className="text-[10px] px-1.5 h-5 font-normal">
                                            {task.type}
                                        </Badge>
                                        <span className="text-xs text-slate-400 truncate">
                                            {dataset?.name}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <Button
                                size="sm"
                                variant="ghost"
                                className="w-full mt-3 h-7 text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 justify-between group-hover:flex hidden"
                                onClick={() => onTaskAction(task.datasetId, task.type)}
                            >
                                Take Action <ArrowRight className="h-3 w-3" />
                            </Button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
