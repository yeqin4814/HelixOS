"use client"

import { useState } from "react"
import { ReconciledLogicBundle } from "@/lib/evidence-center/logic-generator"
import { CSRDraft } from "@/lib/agents/reporting-agent"

export function useEvidenceAnalytics() {
    const [isExecuting, setIsExecuting] = useState(false)
    const [queryResult, setQueryResult] = useState<{ count: number; avg: number } | null>(null)
    const [queryError, setQueryError] = useState<string | null>(null)
    const [isLogicTerminalOpen, setIsLogicTerminalOpen] = useState(false)
    const [activeLogicBundle, setActiveLogicBundle] = useState<ReconciledLogicBundle | null>(null)
    const [csrDraft, setCsrDraft] = useState<CSRDraft | null>(null)

    const runSyntheaQuery = async (studyId: string) => {
        setIsExecuting(true)
        setQueryResult(null)
        setQueryError(null)
        try {
            const res = await fetch('/api/rwe/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    queryId: "prediabetes_patient_condition_counts",
                    studyId
                })
            });
            const data = await res.json();
            if (data.results) {
                setQueryResult({
                    count: data.results.length,
                    avg: data.results.reduce((acc: number, curr: { cond_count: number }) => acc + curr.cond_count, 0) / data.results.length
                })
            } else if (data.error) {
                setQueryError(data.error)
            }
        } catch (e) {
            setQueryError(e instanceof Error ? e.message : "Failed to execute clinical logic")
            console.error("Query failed", e)
        } finally {
            setIsExecuting(false)
        }
    }


    return {
        isExecuting,
        queryResult,
        queryError,
        isLogicTerminalOpen,
        setIsLogicTerminalOpen,
        activeLogicBundle,
        setActiveLogicBundle,
        csrDraft,
        setCsrDraft,
        runSyntheaQuery
    }
}
