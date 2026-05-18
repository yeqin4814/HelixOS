"use client"

import { useState, useRef, useCallback } from "react"
import { AIModel } from "@/lib/domain/entities/ai-model"
import { verifyModelComplianceAction, ComplianceAuditResult } from "@/lib/actions/model-actions"
import { useFeedback } from "@/lib/hooks/use-feedback"

/**
 * R1 Fix: Extracted page-level state from AIRegistryPage (380 LOC → ~40 LOC page).
 *
 * Encapsulates:
 *  - Model selection (click + debounced hover)
 *  - Compliance verification flow (verify → audit result → dialog)
 *  - Dialog state (detail view, audit view, concierge)
 *  - Observability view toggle
 *  - Concierge highlight state
 *
 * Tested independently from the rendering layer.
 */
export function useAIRegistryPageState() {
    // --- View mode ---
    const [showObservability, setShowObservability] = useState(false)

    // --- Feedback ---
    const feedback = useFeedback()
    const { setSuccess, setError } = feedback

    // --- Compliance verification ---
    const [verifyingId, setVerifyingId] = useState<string | null>(null)
    const [isVerifying, setIsVerifying] = useState(false)
    const [auditResult, setAuditResult] = useState<ComplianceAuditResult | null>(null)
    const [isAuditOpen, setIsAuditOpen] = useState(false)

    // --- Model selection & detail ---
    const [isDetailOpen, setIsDetailOpen] = useState(false)
    const [selectedModel, setSelectedModel] = useState<AIModel | null>(null)

    // --- Concierge ---
    const [isConciergeOpen, setIsConciergeOpen] = useState(false)
    const [highlightedModelIds, setHighlightedModelIds] = useState<string[]>([])

    // --- Debounced hover (R4 fix preserved) ---
    const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const handleModelHover = useCallback((model: AIModel) => {
        if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current)
        hoverTimerRef.current = setTimeout(() => setSelectedModel(model), 150)
    }, [])

    const handleModelClick = useCallback((model: AIModel) => {
        if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current)
        setSelectedModel(model)
        setIsDetailOpen(true)
    }, [])

    // --- Auto-select first model when data loads ---
    const initializeSelection = useCallback((models: AIModel[], isLoading: boolean) => {
        if (!isLoading && models.length > 0 && !selectedModel) {
            setSelectedModel(models[0])
        }
    }, [selectedModel])

    // --- Compliance verification handler ---
    const handleVerifyCompliance = useCallback(async (model: AIModel) => {
        setIsVerifying(true)
        setVerifyingId(model.id)
        setSelectedModel(model)
        try {
            const result = await verifyModelComplianceAction(model)
            setAuditResult(result)
            setIsAuditOpen(true)
            setSuccess(`Compliance Audit Complete: Successfully audited ${model.name}.`)
        } catch (error) {
            console.error("Verification failed:", error)
            setError(`Audit Failed: Could not complete compliance audit for ${model.name}. Please try again.`)
        } finally {
            setIsVerifying(false)
            setVerifyingId(null)
        }
    }, [setError, setSuccess])

    // --- Concierge result handler ---
    const handleConciergeResult = useCallback((foundModels: AIModel[]) => {
        setHighlightedModelIds(foundModels.map(m => m.id))
        setSuccess(`Concierge Strategy Applied: Found ${foundModels.length} models matching your R&D objective.`)
    }, [setSuccess])

    return {
        // View mode
        showObservability,
        setShowObservability,

        // Feedback
        feedback,

        // Model selection
        selectedModel,
        handleModelHover,
        handleModelClick,
        initializeSelection,

        // Compliance verification
        verifyingId,
        isVerifying,
        auditResult,
        isAuditOpen,
        setIsAuditOpen,
        handleVerifyCompliance,

        // Detail dialog
        isDetailOpen,
        setIsDetailOpen,

        // Concierge
        isConciergeOpen,
        setIsConciergeOpen,
        highlightedModelIds,
        handleConciergeResult,
    }
}
