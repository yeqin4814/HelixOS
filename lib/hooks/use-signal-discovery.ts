"use client"

import { useEffect, useState } from "react"
import { InsightSignal, MOCK_SIGNALS } from "@/lib/insights/signals"

interface UseSignalDiscoveryResult {
    signals: InsightSignal[]
    isScanning: boolean
    hasNewSignals: boolean
    selectedSignal: InsightSignal | null
    selectSignal: (signal: InsightSignal | null) => void
}

export function useSignalDiscovery(): UseSignalDiscoveryResult {
    const [signals] = useState<InsightSignal[]>(MOCK_SIGNALS)
    const [isScanning, setIsScanning] = useState(true)
    const [hasNewSignals, setHasNewSignals] = useState(MOCK_SIGNALS.length > 0)
    const [selectedSignal, setSelectedSignal] = useState<InsightSignal | null>(null)

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            setIsScanning(false)
            setHasNewSignals(MOCK_SIGNALS.length > 0)
        }, 1200)

        return () => window.clearTimeout(timeoutId)
    }, [])

    const selectSignal = (signal: InsightSignal | null) => {
        setSelectedSignal(signal)
        if (signal) {
            setHasNewSignals(false)
        }
    }

    return {
        signals,
        isScanning,
        hasNewSignals,
        selectedSignal,
        selectSignal,
    }
}