"use client"

import { useState, useEffect, useCallback } from "react"
import { EvidenceStudy, EvidenceStudyStage, EvidenceStudyStageStatus } from "@/lib/evidence-center/types"

export function useEvidenceStudy(initialId?: string) {
    const [study, setStudy] = useState<EvidenceStudy | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const fetchStudy = useCallback(async (id: string) => {
        setIsLoading(true)
        setError(null)
        try {
            const res = await fetch(`/api/evidence/studies/${id}`)
            if (!res.ok) throw new Error("Failed to fetch study")
            const data = await res.json()
            setStudy(data.study)
        } catch (err) {
            setError(err instanceof Error ? err.message : "Fetch failed")
        } finally {
            setIsLoading(false)
        }
    }, [])

    const createStudy = async (title: string) => {
        setIsLoading(true)
        try {
            const res = await fetch("/api/evidence/studies", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title })
            })
            const data = await res.json()
            setStudy(data.study)
            return data.study
        } catch (err) {
            setError("Failed to create study")
        } finally {
            setIsLoading(false)
        }
    }

    const updateStudy = async (updates: Partial<EvidenceStudy>) => {
        if (!study) return
        try {
            const res = await fetch(`/api/evidence/studies/${study.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updates)
            })
            const data = await res.json()
            setStudy(data.study)
        } catch (err) {
            setError("Failed to update study")
        }
    }

    const advanceStage = async (nextStage: EvidenceStudyStage) => {
        if (!study) return { success: false, error: "No study active" }
        try {
            const res = await fetch(`/api/evidence/studies/${study.id}/gate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nextStage })
            })
            const data = await res.json()
            if (!res.ok) {
                // Return data even on error so UI can show missing artifacts
                return { success: false, error: data.error, missing: data.missing }
            }
            setStudy(data.study)
            return { success: true }
        } catch (err) {
            setError("Gate transition failed")
            return { success: false, error: "Network error" }
        }
    }

    useEffect(() => {
        if (initialId) {
            fetchStudy(initialId)
        }
    }, [initialId, fetchStudy])

    return {
        study,
        isLoading,
        error,
        createStudy,
        updateStudy,
        advanceStage,
        refresh: () => study && fetchStudy(study.id)
    }
}
