"use client"

import { useState } from "react"
import { useToast } from "@/components/atomic/toast"

export function useInsightBook() {
    const { showToast } = useToast()
    const [isSynthesizing, setIsSynthesizing] = useState(false)
    const [lastGenerated, setLastGenerated] = useState<number | null>(null)

    const handleGenerateManuscript = () => {
        setIsSynthesizing(true)
        setTimeout(() => {
            setLastGenerated(Date.now())
            showToast({
                title: "Dossier Synthesized",
                description: "Scientific Rationale has been updated with the latest Nexus insights.",
                type: "success"
            })
            setIsSynthesizing(false)
        }, 2000)
    }

    return {
        isSynthesizing,
        lastGenerated,
        handleGenerateManuscript
    }
}
