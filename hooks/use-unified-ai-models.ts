"use client"

import { useState, useMemo, useEffect, useCallback } from "react"
import { AIModel } from "@/components/domain/model-card"
import { MOCK_MODELS } from "@/lib/data/mock-models"
import { dispatchSemanticAction } from "@/lib/actions/semantic-actions"
import { fetchAIModels } from "@/lib/services/marketplace-om"

/**
 * DIP / Unified Model Discovery Hook
 * 
 * Provides a single source of truth for AI model discovery, filtering, and persona-based experiences.
 */
export function useUnifiedAIModels() {
    const [models, setModels] = useState<AIModel[]>([])
    const [searchQuery, setSearchQuery] = useState("")
    const [riskFilter, setRiskFilter] = useState<string | null>(null)
    const [statusFilter, setStatusFilter] = useState<string | null>(null)
    const [standardsFilter, setStandardsFilter] = useState<string | null>(null)
    const [selectedObjective, setSelectedObjective] = useState<string | null>(null)
    const [role, setRole] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<Error | null>(null)

    // Sync persona from localStorage
    useEffect(() => {
        const savedRole = typeof window !== 'undefined' ? localStorage.getItem('helix_demo_role') : null
        setRole(savedRole)
    }, [])

    // Fetch models (Integration of Semantic Layer + Local Context)
    const loadModels = useCallback(async () => {
        setIsLoading(true)
        try {
            let fetchedModels: any[] = []

            // If objective is set, use the semantic recommender
            if (selectedObjective) {
                fetchedModels = await dispatchSemanticAction('RecommendModelByObjective', {
                    objective: selectedObjective
                })
            } else {
                // Bridge OpenMetadata Registry + Local Context
                const omModels = await fetchAIModels()
                
                // Combine OM models with local mocks, removing duplicates by ID
                const combined = [...omModels]
                MOCK_MODELS.forEach(mock => {
                    if (!combined.some(m => m.id === mock.id)) {
                        combined.push(mock)
                    }
                })

                fetchedModels = combined
            }

            setModels(fetchedModels)
        } catch (err) {
            console.error("Unified model discovery failed:", err)
            setError(err instanceof Error ? err : new Error("Discovery Error"))
            // Fallback to mock on error
            setModels(MOCK_MODELS)
        } finally {
            setIsLoading(false)
        }
    }, [selectedObjective])

    useEffect(() => {
        loadModels()
    }, [loadModels])

    // Client-side filtering
    const filteredModels = useMemo(() => {
        return models.filter((model) => {
            const matchesSearch = model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                model.purpose.toLowerCase().includes(searchQuery.toLowerCase()) ||
                model.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (model.standards && model.standards.some((s: string) => s.toLowerCase().includes(searchQuery.toLowerCase())))

            const matchesRisk = !riskFilter || model.riskLevel.toLowerCase() === riskFilter.toLowerCase()
            const matchesStatus = !statusFilter || model.status.toLowerCase() === statusFilter.toLowerCase()
            const matchesStandards = !standardsFilter || (model.standards && model.standards.some((s: string) => s.toLowerCase() === standardsFilter.toLowerCase()))

            return matchesSearch && matchesRisk && matchesStatus && matchesStandards
        })
    }, [models, searchQuery, riskFilter, statusFilter, standardsFilter])

    return {
        models: filteredModels,
        totalCount: models.length,
        searchQuery,
        setSearchQuery,
        riskFilter,
        setRiskFilter,
        statusFilter,
        setStatusFilter,
        standardsFilter,
        setStandardsFilter,
        selectedObjective,
        setSelectedObjective,
        role,
        isLoading,
        error,
        refresh: loadModels
    }
}
