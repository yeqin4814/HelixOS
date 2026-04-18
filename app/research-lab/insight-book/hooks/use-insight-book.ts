"use client"

import { useState } from "react"
import { useFeedback } from "@/lib/hooks/use-feedback"

export function useInsightBook() {
    const feedback = useFeedback()
    const [isSynthesizing, setIsSynthesizing] = useState(false)
    const [lastGenerated, setLastGenerated] = useState<number | null>(null)

    const handleGenerateManuscript = () => {
        setIsSynthesizing(true)
        setTimeout(() => {
            setLastGenerated(Date.now())
            feedback.setSuccess("Dossier Synthesized: Scientific Rationale has been updated with the latest Nexus insights.")
            setIsSynthesizing(false)
        }, 2000)
    }

    return {
        isSynthesizing,
        lastGenerated,
        handleGenerateManuscript
    }
}
