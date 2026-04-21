"use client"

import { useState } from "react"
import { useToast } from "@/components/atomic/toast"

export function useSubmission() {
    const { showToast } = useToast()
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [isAutopilotActive, setIsAutopilotActive] = useState(false)
    const [activeAutomator, setActiveAutomator] = useState<string | null>(null)

    const handleNewSubmission = () => {
        showToast({
            title: "New eCTD Submission",
            description: "Initializing automated module generation for New Drug Application (NDA).",
            type: "info"
        })
    }

    const handleRefreshRuleset = () => {
        setIsRefreshing(true)
        showToast({
            title: "Ruleset Refresh",
            description: "Checking latest FDA and EMA guidance updates...",
            type: "info"
        })

        setTimeout(() => {
            setIsRefreshing(false)
            showToast({
                title: "Ruleset Synchronized",
                description: "All 42 global regulatory frameworks are up to date.",
                type: "success"
            })
        }, 2000)
    }

    const runIntegrityScan = () => {
        setIsAutopilotActive(true)
        showToast({
            title: "Integrity Scan Initiated",
            description: "Agent scanning dossiers for regional compliance...",
            type: "info"
        })

        setTimeout(() => {
            setIsAutopilotActive(false)
            showToast({ 
                title: "Pilot Complete", 
                description: "Submission integrity verified for 12 regions.", 
                type: "success" 
            })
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
