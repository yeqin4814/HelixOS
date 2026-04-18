"use client"

import { useState, useEffect } from "react"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { useProgram } from "@/context/program-context"
import { TARGET_INSIGHTS } from "../constants/biomarker-data"

export function useBiomarkers() {
    const feedback = useFeedback()
    const { activeProgram, updateProgram } = useProgram()
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedTarget, setSelectedTarget] = useState<any>(null)
    const [isSyncing, setIsSyncing] = useState(false)

    // Sync with Active Program on load
    useEffect(() => {
        if (activeProgram?.targetProfile) {
            const match = TARGET_INSIGHTS.find(t => t.target === activeProgram.targetProfile?.symbol)
            if (match) setSelectedTarget(match)
        } else if (activeProgram?.primaryTarget) {
            const match = TARGET_INSIGHTS.find(t => t.target === activeProgram.primaryTarget)
             if (match) setSelectedTarget(match)
        }
    }, [activeProgram])

    const handleSyncToProgram = () => {
        if (!activeProgram) {
            feedback.setError("No Active Program: Please select a program from the dashboard first.")
            return
        }

        if (!selectedTarget) return

        setIsSyncing(true)
        // Simulate API lookup/analysis
        setTimeout(() => {
            updateProgram(activeProgram.id, {
                targetProfile: {
                    symbol: selectedTarget.target,
                    tumorType: selectedTarget.tumor,
                    mechanism: "Competitive Inhibition"
                },
                biomarkers: ["High Expression", "Mutation Signature"],
                stage: "safety", // Progress to next stage (Safety Oracle)
                lastSyncAt: Date.now()
            })
            
            feedback.setSuccess(`Nexus Sync Complete: Target ${selectedTarget.target} synced to Program: ${activeProgram.name}`)
            setIsSyncing(false)
        }, 1200)
    }

    return {
        searchQuery,
        setSearchQuery,
        selectedTarget,
        setSelectedTarget,
        isSyncing,
        activeProgram,
        handleSyncToProgram
    }
}
