import { useState, useCallback } from "react"

export type AgentState = "IDLE" | "ANALYZING_INTENT" | "QUERYING_METRICS" | "SYNTHESIZING_ANSWER" | "COMPLETE"

export const MOCK_ANSWERS: Record<string, any> = {
    default: {
        title: "KPI Analysis Complete",
        summary: "The variance you are observing is primarily driven by recent onboarding of the Claims Data Pipeline, which introduced a temporary drop in overall Quality Score but increased Data Capital asset counts.",
        metrics: [
            { label: "Pipeline Quality Drop", value: "-4.2%", trend: "down" },
            { label: "Asset Volume Increase", value: "+150", trend: "up" },
            { label: "SLA Adherence Impact", value: "-0.5%", trend: "down" }
        ],
        details: "At 14:00 UTC yesterday, 150 new assets were registered from the new Claims pipeline. These assets have not yet completed the full Fit-Assessment workflows, temporarily dragging down the global aggregate Quality Score."
    }
}

export function useKPIAgent() {
    const [step, setStep] = useState<"intent" | "results">("intent")
    const [agentState, setAgentState] = useState<AgentState>("IDLE")
    const [intent, setIntent] = useState("")

    const submitIntent = useCallback((val: string) => {
        if (!val.trim()) return

        setIntent(val)
        setAgentState("ANALYZING_INTENT")
        setStep("intent")

        setTimeout(() => setAgentState("QUERYING_METRICS"), 1000)
        setTimeout(() => setAgentState("SYNTHESIZING_ANSWER"), 2000)

        setTimeout(() => {
            setStep("results")
            setAgentState("COMPLETE")
        }, 3200)

    }, [])

    const reset = useCallback(() => {
        setStep("intent")
        setAgentState("IDLE")
        setIntent("")
    }, [])

    return {
        step,
        agentState,
        intent,
        setIntent,
        submitIntent,
        reset,
        result: agentState === "COMPLETE" ? MOCK_ANSWERS.default : null
    }
}
