import { useState } from "react"

import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { Checkbox } from "@/components/atomic/checkbox"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"
import { PlayCircle, AlertTriangle, CheckCircle2 } from "lucide-react"

interface QualityRule {
    id: string
    name: string
    assetName: string
    type: "Completeness" | "Validity" | "Accuracy" | "Timeliness"
    lastRun: string
    status: "Pass" | "Fail" | "Warning"
    score: number
    threshold: number
}

const getStatusBadge = (status: QualityRule["status"]) => {
    switch (status) {
        case "Pass":
            return <Badge className="bg-success/15 text-emerald-700 hover:bg-success/25 border-emerald-200 gap-1"><CheckCircle2 className="h-3 w-3" /> Pass</Badge>
        case "Fail":
            return <Badge className="bg-destructive/15 text-destructive hover:bg-destructive/25 border-destructive/20 gap-1"><AlertTriangle className="h-3 w-3" /> Fail</Badge>
        case "Warning":
            return <Badge className="bg-warning/15 text-amber-700 hover:bg-warning/25 border-amber-200 gap-1"><AlertTriangle className="h-3 w-3" /> Warning</Badge>
        default:
            return null
    }
}

export function QualityRuleList({ rules }: { rules: QualityRule[] }) {
    const { feedback, setLoading, setSuccess, setError } = useFeedback()
    const [runningRuleId, setRunningRuleId] = useState<string | null>(null)

    const handleRun = (id: string) => {
        setRunningRuleId(id)
        setTimeout(() => setRunningRuleId(null), 2000) // Mock run delay
    }

    return (
        <div className="flex flex-col gap-4">
            <InlineStatus feedback={feedback} />
            <div className="flex justify-between items-center pb-2">
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setLoading("Opening DAG scheduling config...")}>Schedule Run</Button>
                    <Button size="sm" onClick={() => setLoading("Opening rule editor...")}>New Rule</Button>
                </div>
            </div>
            <div className="divide-y divide-border border-t border-border">
                {rules.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                        <p>No quality rules configured.</p>
                        <Button variant="link" className="mt-2" onClick={() => setLoading("Opening rule editor...")}>Create your first rule</Button>
                    </div>
                ) : (
                    rules.map((rule) => (
                        <div key={rule.id} className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-4 flex-1">
                                <Checkbox />
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className="font-medium text-foreground">{rule.name}</h4>
                                        {getStatusBadge(rule.status)}
                                    </div>
                                    <p className="text-sm text-muted-foreground">Asset: <span className="font-medium text-foreground/80">{rule.assetName}</span> • Type: {rule.type}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-6">
                                <div className="text-right">
                                    <div className="text-sm font-medium">Score: {rule.score}%</div>
                                    <div className="text-xs text-muted-foreground">Threshold: {rule.threshold}%</div>
                                </div>
                                <div className="text-right w-24">
                                    <div className="text-xs text-muted-foreground">Last Run</div>
                                    <div className="text-sm font-medium">{rule.lastRun}</div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 gap-2 text-primary w-20"
                                    onClick={() => handleRun(rule.id)}
                                    disabled={runningRuleId === rule.id}
                                >
                                    {runningRuleId === rule.id ? (
                                        <span className="animate-pulse">...</span>
                                    ) : (
                                        <>
                                            <PlayCircle className="h-4 w-4" />
                                            Run
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
