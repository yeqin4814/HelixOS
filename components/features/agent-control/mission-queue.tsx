"use client"

import { Badge } from "@/components/atomic/badge"
import { MoreHorizontal, GripVertical } from "lucide-react"

const COLUMNS = [
    { id: "inbox", title: "INBOX", count: 1, color: "border-t-primary" },
    { id: "assigned", title: "ASSIGNED", count: 1, color: "border-t-amber-500" },
    { id: "progress", title: "IN PROGRESS", count: 2, color: "border-t-blue-500" },
    { id: "testing", title: "VERIFICATION", count: 0, color: "border-t-emerald-500" },
    { id: "review", title: "REVIEW", count: 0, color: "border-t-purple-500" },
]

const TASKS = [
    {
        id: 1, title: "Anomalous Access Pattern: Finance",
        column: "inbox", priority: "high", time: "10 mins ago",
        role: "Access Agent", roleColor: "text-blue-600"
    },
    {
        id: 2, title: "GDPR Policy Drift: Customer Lake",
        column: "assigned", priority: "critical", time: "1 hour ago",
        role: "Policy Agent", roleColor: "text-amber-600"
    },
    {
        id: 3, title: "Profile New Claims Dataset",
        column: "progress", priority: "normal", time: "2 hours ago",
        role: "Quality Agent", roleColor: "text-emerald-600"
    },
    {
        id: 4, title: "Monthly KPI Report Gen",
        column: "progress", priority: "low", time: "4 hours ago",
        role: "KPI Agent", roleColor: "text-purple-600"
    },
    {
        id: 5, title: "Access Request: Commercial Intent",
        column: "inbox", priority: "high", time: "Just now",
        role: "Access Agent", roleColor: "text-blue-600"
    },
]

export function MissionQueue() {
    return (
        <div className="flex-1 flex flex-col bg-background text-foreground min-h-0 min-w-0 overflow-hidden">
            <div className="h-10 border-b border-border flex items-center px-4 bg-muted/20 shrink-0">
                <h2 className="text-xs font-bold tracking-wider text-muted-foreground flex items-center gap-2">
                    <span className="text-primary">›</span> MISSION QUEUE
                </h2>
            </div>

            <div className="flex-1 flex gap-3 p-4 overflow-x-auto min-h-0 bg-muted/10">
                {COLUMNS.map((col) => (
                    <div key={col.id} className="flex-shrink-0 w-[220px] lg:w-[240px] xl:flex-1 xl:min-w-[200px] xl:max-w-[280px] flex flex-col h-full bg-card rounded-lg border border-border">
                        <div className={`flex items-center justify-between p-3 border-t-[3px] rounded-t-lg bg-muted/30 ${col.color}`}>
                            <span className="text-[10px] font-bold tracking-wider text-muted-foreground">{col.title}</span>
                            <Badge variant="secondary" className="h-5 min-w-[20px] justify-center px-1 text-[9px]">
                                {col.count}
                            </Badge>
                        </div>

                        <div className="p-2 space-y-2 flex-1 overflow-y-auto">
                            {TASKS.filter(t => t.column === col.id).map(task => (
                                <div key={task.id} className="bg-background p-3 rounded border border-border hover:border-primary/50 group cursor-grab active:cursor-grabbing shadow-sm transition-all hover:shadow-md">
                                    <div className="flex justify-between items-start mb-2">
                                        <GripVertical aria-hidden="true" className="h-3 w-3 text-muted-foreground/30 opacity-0 group-hover:opacity-100" />
                                        <button aria-label="Task options" className="p-0.5 rounded hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                                            <MoreHorizontal aria-hidden="true" className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                                        </button>
                                    </div>
                                    <h3 className="text-sm font-medium text-foreground mb-3 leading-snug">{task.title}</h3>

                                    <div className="flex items-center gap-2 mb-3">
                                        <div className={`h-1.5 w-1.5 rounded-full ${task.roleColor.replace('text-', 'bg-')}`} />
                                        <span className="text-xs text-muted-foreground">{task.role}</span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <Badge variant="outline" className={`
                               border-0 rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wider
                               ${task.priority === 'critical' ? 'bg-destructive/10 text-destructive' : ''}
                               ${task.priority === 'high' ? 'bg-warning/10 text-amber-600' : ''}
                               ${task.priority === 'normal' ? 'bg-blue-500/10 text-blue-600' : ''}
                               ${task.priority === 'low' ? 'bg-muted text-muted-foreground' : ''}
                            `}>
                                            {task.priority}
                                        </Badge>
                                        <span className="text-[10px] text-muted-foreground">{task.time}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
