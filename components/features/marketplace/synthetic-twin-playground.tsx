"use client"

import React, { useState, useEffect } from "react"
import { Bot, ShieldCheck, Database, Code2, Loader2, Sparkles, CheckCircle2, Play, Table2, Sigma } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Progress } from "@/components/atomic/progress"
import { Badge } from "@/components/atomic/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/atomic/tabs"
import { MOCK_SYNTHETIC_DATA } from "@/lib/data/synthetic-data"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/atomic/table"

export function SyntheticTwinPlayground({ datasetId, isApproved }: { datasetId: string, isApproved: boolean }) {
    const [progress, setProgress] = useState(0)
    const [status, setStatus] = useState<"idle" | "generating" | "ready">("idle")
    const [statusText, setStatusText] = useState("Initializing Synthetic Engine...")

    const handleGenerate = () => {
        setStatus("generating")
        setProgress(0)

        const phases = [
            { t: 0, text: "Analyzing original schema and distributions..." },
            { t: 25, text: "Training lightweight generative model..." },
            { t: 50, text: "Generating differential privacy synthetic records..." },
            { t: 75, text: "Validating column fidelity and privacy bounds..." },
            { t: 95, text: "Finalizing Safe Preview Playground..." }
        ]

        let currentPhase = 0

        const interval = setInterval(() => {
            setProgress(prev => {
                const next = prev + (Math.random() * 5 + 2)

                // Update text based on progress
                if (currentPhase < phases.length - 1 && next >= phases[currentPhase + 1].t) {
                    currentPhase++
                    setStatusText(phases[currentPhase].text)
                }

                if (next >= 100) {
                    clearInterval(interval)
                    setStatus("ready")
                    return 100
                }
                return next
            })
        }, 200)
    }

    if (isApproved) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-200 dark:border-emerald-900 rounded-xl">
                <CheckCircle2 className="h-12 w-12 text-success mb-4" />
                <h3 className="text-xl font-bold text-foreground">Full Access Granted</h3>
                <p className="text-muted-foreground mt-2 max-w-md">
                    You have full, unmasked access to the original production dataset. The synthetic twin playground is bypassed. Switch back to the Overview tab or access the data directly in your workspace.
                </p>
                <Button className="mt-6 bg-emerald-600 hover:bg-emerald-700">Open in Databricks</Button>
            </div>
        )
    }

    if (status === "idle") {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center bg-card border border-border rounded-xl shadow-sm">
                <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                    <Sparkles className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-2xl font-bold tracking-tight">Generate a Synthetic Twin</h3>
                <p className="text-sm text-muted-foreground mt-2 max-w-lg mb-8 leading-relaxed">
                    Waiting on legal or compliance approval? The <strong className="text-foreground font-bold">Autonomous Broker</strong> can generate a 100% privacy-safe, statistically identical synthetic dataset so you can start writing your analytics code immediately.
                </p>

                <div className="grid grid-cols-3 gap-8 mb-8 text-sm">
                    <div className="flex flex-col items-center gap-2">
                        <ShieldCheck className="h-5 w-5 text-success" />
                        <span className="font-semibold">Zero Re-Identification Risk</span>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground/60">Safe for local exploration</span>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <Database className="h-5 w-5 text-blue-500" />
                        <span className="font-semibold">{">95%"} Statistical Fidelity</span>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground/60">Identical schema & distributions</span>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <Bot className="h-5 w-5 text-warning" />
                        <span className="font-semibold">Instant Generation</span>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground/60">Ready in seconds, not weeks</span>
                    </div>
                </div>

                <Button size="lg" onClick={handleGenerate} className="gap-2">
                    <Sparkles className="h-4 w-4" />
                    Generate Synthetic Twin
                </Button>
            </div>
        )
    }

    if (status === "generating") {
        return (
            <div className="flex flex-col items-center justify-center p-20 text-center bg-card border border-border rounded-xl shadow-sm">
                <Loader2 className="h-12 w-12 text-primary animate-spin mb-6" />
                <h3 className="text-xl font-bold tracking-tight mb-2">Synthesizing Dataset…</h3>
                <p className="text-sm text-muted-foreground max-w-sm mb-6 h-5 font-medium">{statusText}</p>
                <div className="w-full max-w-md">
                    <Progress value={progress} className="h-2" />
                    <div className="flex justify-between text-xs text-muted-foreground mt-2 font-mono">
                        <span>0%</span>
                        <span>{Math.round(progress)}%</span>
                        <span>100%</span>
                    </div>
                </div>
            </div>
        )
    }

    // READY STATE
    return (
        <div className="flex flex-col gap-6">
            {/* Header / Scores */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Overall Fidelity</h4>
                        <div className="flex items-end gap-2">
                            <span className="text-4xl font-bold tracking-tight text-blue-600 dark:text-blue-400">{MOCK_SYNTHETIC_DATA.fidelityScore}%</span>
                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider pb-1">match</span>
                        </div>
                    </div>
                    <Progress value={MOCK_SYNTHETIC_DATA.fidelityScore} className="h-1.5 mt-4" />
                </div>

                <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Privacy Safety</h4>
                        <div className="flex items-end gap-2">
                            <span className="text-4xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">{MOCK_SYNTHETIC_DATA.privacyScore}%</span>
                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider pb-1">k-anon</span>
                        </div>
                    </div>
                    <Progress value={MOCK_SYNTHETIC_DATA.privacyScore} className="h-1.5 mt-4" />
                </div>

                <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col justify-center items-center text-center gap-3">
                    <Badge variant="outline" className="border-blue-500/20 text-blue-600 bg-blue-50/50 gap-1 px-3 py-1 font-bold text-[10px] uppercase tracking-wider">
                        <Sparkles className="h-3 w-3" />
                        Safe Preview Active
                    </Badge>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                        You are querying a lightweight, synthetic version of the data. Queries will transparently switch to production once DUA is signed.
                    </p>
                </div>
            </div>

            <Tabs defaultValue="data" className="w-full">
                <TabsList className="mb-4">
                    <TabsTrigger value="data" className="gap-2"><Table2 className="h-4 w-4" /> Data Preview</TabsTrigger>
                    <TabsTrigger value="fidelity" className="gap-2"><Sigma className="h-4 w-4" /> Fidelity Metrics</TabsTrigger>
                    <TabsTrigger value="scratchpad" className="gap-2"><Code2 className="h-4 w-4" /> Analyst Scratchpad</TabsTrigger>
                </TabsList>

                <TabsContent value="data">
                    <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Synthetic Patient_ID</TableHead>
                                    <TableHead>Age</TableHead>
                                    <TableHead>Tumor Size (cm)</TableHead>
                                    <TableHead>Treatment Duration (days)</TableHead>
                                    <TableHead>Outcome</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {MOCK_SYNTHETIC_DATA.records.map((r) => (
                                    <TableRow key={r.id}>
                                        <TableCell className="font-mono text-xs">{r.patient_id}</TableCell>
                                        <TableCell>{r.age}</TableCell>
                                        <TableCell>{r.tumor_size}</TableCell>
                                        <TableCell>{r.treatment_duration}</TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className="font-normal">
                                                {r.outcome as string}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </TabsContent>

                <TabsContent value="fidelity">
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {MOCK_SYNTHETIC_DATA.metrics.map((metric) => (
                            <div key={metric.column} className="bg-card border border-border rounded-xl p-6 shadow-sm">
                                <h4 className="font-mono text-sm font-semibold mb-2">{metric.column}</h4>
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-xs text-muted-foreground">Fidelity Score</span>
                                    <span className="font-bold text-sm">{metric.fidelityScore}%</span>
                                </div>
                                {/* Simple CSS mock bar chart representation */}
                                <div className="space-y-2">
                                    {metric.syntheticDistribution.map((val, idx) => (
                                        <div key={idx} className="flex items-center gap-2">
                                            <div className="w-full bg-muted rounded-full h-2 relative">
                                                <div className="absolute top-0 left-0 h-2 bg-blue-500/80 rounded-full" style={{ width: `${metric.originalDistribution[idx] * 2}%` }}></div>
                                                <div className="absolute top-0 left-0 h-2 bg-success rounded-full mt-2" style={{ width: `${val * 2}%` }}></div>
                                            </div>
                                        </div>
                                    ))}
                                    <div className="flex gap-4 mt-4 justify-center">
                                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground uppercase"><div className="w-2 h-2 bg-blue-500/80 rounded-full"></div> Original</div>
                                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground uppercase"><div className="w-2 h-2 bg-success rounded-full"></div> Synthetic</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="scratchpad">
                    <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden flex flex-col md:flex-row h-[400px]">
                        <div className="flex-1 bg-zinc-950 text-amber-400 font-mono text-sm p-4 relative overflow-auto">
                            <div className="absolute top-4 right-4 flex gap-2">
                                <Button size="sm" className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 gap-1 text-white">
                                    <Play className="h-3 w-3" /> Run Preview
                                </Button>
                            </div>
                            <pre className="mt-8">
                                {`-- Example Query against Synthetic Twin
SELECT 
    outcome,
    AVG(tumor_size) as avg_tumor_size,
    AVG(treatment_duration) as avg_duration
FROM 
    synthetic_oncology_01
GROUP BY 
    outcome
ORDER BY 
    avg_tumor_size DESC;`}
                            </pre>
                        </div>
                        <div className="w-full md:w-[350px] border-l border-border bg-muted/30 p-4">
                            <h4 className="font-semibold text-sm mb-4">Query Output</h4>
                            <div className="bg-card border border-border rounded-md overflow-hidden text-xs">
                                <table className="w-full">
                                    <thead className="bg-muted">
                                        <tr>
                                            <th className="p-2 text-left">outcome</th>
                                            <th className="p-2 text-right">avg_tumor_size</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr className="border-t border-border">
                                            <td className="p-2">Non-Responder</td>
                                            <td className="p-2 font-mono text-right">4.8</td>
                                        </tr>
                                        <tr className="border-t border-border">
                                            <td className="p-2">Partial Responder</td>
                                            <td className="p-2 font-mono text-right">1.95</td>
                                        </tr>
                                        <tr className="border-t border-border">
                                            <td className="p-2">Responder</td>
                                            <td className="p-2 font-mono text-right">2.36</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>

        </div>
    )
}
