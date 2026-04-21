"use client"

import { useState, useEffect } from "react"
import { useToast } from "@/components/atomic/toast"
import { useProgram } from "@/context/program-context"
import { TARGET_INSIGHTS } from "../constants/biomarker-data"

export function useBiomarkers() {
    const { showToast } = useToast()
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
            showToast({
                title: "No Active Program",
                description: "Please select a program from the dashboard first.",
                type: "error"
            })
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
            
            showToast({
                title: "Nexus Sync Complete",
                description: `Target ${selectedTarget.target} synced to Program: ${activeProgram.name}`,
                type: "success"
            })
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
