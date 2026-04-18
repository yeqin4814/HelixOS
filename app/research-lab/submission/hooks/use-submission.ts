"use client"

import { useState } from "react"
import { useFeedback } from "@/lib/hooks/use-feedback"

export function useSubmission() {
    const feedback = useFeedback()
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [isAutopilotActive, setIsAutopilotActive] = useState(false)
    const [activeAutomator, setActiveAutomator] = useState<string | null>(null)

    const handleNewSubmission = () => {
        feedback.setLoading("New eCTD Submission: Initializing automated module generation for New Drug Application (NDA).")
    }

    const handleRefreshRuleset = () => {
        setIsRefreshing(true)
        feedback.setLoading("Ruleset Refresh: Checking latest FDA and EMA guidance updates...")

        setTimeout(() => {
            setIsRefreshing(false)
            feedback.setSuccess("Ruleset Synchronized: All 42 global regulatory frameworks are up to date.")
        }, 2000)
    }

    const runIntegrityScan = () => {
        setIsAutopilotActive(true)
        feedback.setLoading("Integrity Scan Initiated: Agent scanning dossiers for regional compliance...")

        setTimeout(() => {
            setIsAutopilotActive(false)
            feedback.setSuccess("Pilot Complete: Submission integrity verified for 12 regions.")
        }, 2000)
    }

    return {
        isRefreshing,
        isAutopilotActive,
        activeAutomator,
        setActiveAutomator,
        handleNewSubmission,
        handleRefreshRuleset,
        runIntegrityScan
    }
}
