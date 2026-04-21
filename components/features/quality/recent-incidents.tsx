"use client"

import { useState } from "react"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/atomic/card"
import { Badge } from "@/components/atomic/badge"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { AlertCircle, Clock, Database, FileWarning, ArrowRight, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { useActivityStore } from "@/lib/stores/activity-store"

import { MOCK_INCIDENTS } from "@/lib/data/mock-quality-data"
import { Incident } from "@/lib/types/quality"
import { AutoRemediateModal } from "./auto-remediate-modal"

export function RecentIncidents() {
    const { addActivity } = useActivityStore()
    const [remediating, setRemediating] = useState<Incident | null>(null)
    const handleInvestigate = (id: string) => {
        console.log(`Investigating incident ${id}`)
        addActivity({ title: "Incident Investigation", description: `Opening incident timeline and details for ${id}.`, type: "info" })
    }

    return (
        <Card className="h-full border-border flex flex-col overflow-hidden">
            <CardHeader className="pb-3 border-b border-border/50 bg-muted/20">
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <CardTitle className="text-base font-semibold flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 text-primary" />
                            Recent Data Incidents
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                            Real-time alerts from data observability monitors
                        </p>
                    </div>
                    <Button variant="ghost" size="sm" className="text-xs h-8" onClick={() => addActivity({ title: "View All Incidents", description: "Navigating to incident log...", type: "info" })}>
                        View All
                    </Button>
                </div>
            </CardHeader>
            <ScrollArea className="flex-1">
                {MOCK_INCIDENTS.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full p-8 text-muted-foreground">
                        <CheckCircle2 className="h-8 w-8 mb-2 text-muted-foreground/50" />
                        <p className="text-sm">No active incidents</p>
                        <p className="text-xs text-muted-foreground/70">System is healthy</p>
                    </div>
                ) : (
                    <div className="divide-y divide-border/50">
                        {MOCK_INCIDENTS.map((incident) => (
                            <div key={incident.id} className="p-4 hover:bg-muted/30 transition-colors group">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2">
                                        <StatusIcon status={incident.status} />
                                        <span className="text-xs font-mono text-muted-foreground">{incident.id}</span>
                                        <SeverityBadge severity={incident.severity} />
                                    </div>
                                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {incident.detectedAt}
                                    </span>
                                </div>

                                <h4 className="text-sm font-medium mb-1 group-hover:text-primary transition-colors cursor-pointer">
                                    {incident.title}
                                </h4>

                                <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                                    <div className="flex items-center gap-1">
                                        <Database className="h-3 w-3" />
                                        <span className="font-medium text-foreground">{incident.asset}</span>
                                    </div>
                                    <span>•</span>
                                    <span>{incident.type}</span>
                                    <span>•</span>
                                    <span>{incident.owner}</span>
                                </div>

                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-xs w-full active:scale-95 transition-transform"
                                        onClick={() => handleInvestigate(incident.id)}
                                    >
                                        Investigate
                                    </Button>
                                    <Button
                                        size="sm"
                                        className="h-7 text-xs w-full active:scale-95 transition-transform bg-primary font-bold text-primary-foreground hover:bg-primary/90"
                                        onClick={() => setRemediating(incident)}
                                    >
                                        Auto-Remediate
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </ScrollArea>
            {remediating && (
                <AutoRemediateModal
                    incidentId={remediating.id}
                    asset={remediating.asset}
                    type={remediating.type}
                    onClose={() => setRemediating(null)}
                />
            )}
        </Card>
    )
}

function SeverityBadge({ severity }: { severity: Incident['severity'] }) {
    const styles = {
        Critical: "bg-destructive/10 text-destructive hover:bg-destructive/20 border-destructive/20",
        High: "bg-orange-500/10 text-orange-500 hover:bg-orange-500/20 border-orange-500/20",
        Medium: "bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 border-yellow-500/20",
        Low: "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 border-blue-500/20",
    }
    return <Badge variant="outline" className={styles[severity]}>{severity}</Badge>
}

function StatusIcon({ status }: { status: Incident['status'] }) {
    if (status === "Resolved") return <CheckCircle2 className="h-4 w-4 text-green-500" />
    if (status === "Investigating") return <Clock className="h-4 w-4 text-orange-500" />
    return <FileWarning className="h-4 w-4 text-destructive" />
}
