"use client"

import { useState, useMemo, useEffect, useCallback } from "react"
import { AIModel } from "@/lib/domain/entities/ai-model"
import { MOCK_MODELS } from "@/lib/data/mock-models"
import { dispatchSemanticAction } from "@/lib/actions/semantic-actions"
import { fetchAIModels } from "@/lib/services/marketplace-om"

/**
 * Helper to map semantic-layer metadata to UI-layer model interface.
 */
function mapMetadataToAIModel(meta: any): AIModel {
    // If it's already an AIModel (from mocks), return as is
    if ('purpose' in meta && 'riskLevel' in meta) {
        return meta as AIModel;
    }

    // Map from ModelMetadata (lib/services/model-registry-service.ts)
    return {
        id: meta.id,
        name: meta.name,
        version: "1.0.0", // Default since meta doesn't have it
        purpose: `${meta.provider} ${meta.type} optimized for ${meta.objectives.join(', ')} tasks. Reasoning score: ${meta.scores?.reasoning || 0}.`,
        riskLevel: meta.type === 'EMBEDDING' ? "Low" : (meta.scores?.reasoning > 90 ? "High" : "Medium"),
        status: meta.id.includes('sonnet') || meta.id.includes('4o') ? "Production" : "Staging",
        driftScore: Math.floor(Math.random() * 5), // Mock drift
        complianceStatus: meta.guardrails?.privacy === 'Shielded' ? "Compliant" : "Review Needed",
        trainingData: meta.training_data || "Proprietary Datasets",
        standards: meta.guardrails?.compliance || [],
        objective: meta.objectives?.[0], // Pick first as representative
        methodology: `Semantic Registry / ${meta.provider}`,
        trustScore: meta.scores?.accuracy || 92.5 + Math.random() * 5,
        trustStatement: meta.description || "Systematic evaluation of and drift monitoring is core to this model's high-reliability governance profile.",
        scores: {
            reasoning: meta.scores?.reasoning || 0,
            extraction: meta.scores?.extraction || 0,
            speed: meta.scores?.speed || 0,
        }
    };
}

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
            let rawModels: any[] = []

            // If objective is set, use the semantic recommender
            if (selectedObjective) {
                rawModels = await dispatchSemanticAction('RecommendModelByObjective', {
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

                rawModels = combined
            }

            // Apply mapping for UI compatibility
            setModels(rawModels.map(mapMetadataToAIModel))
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
            if (!model) return false;

            const nameMatch = model.name?.toLowerCase().includes(searchQuery.toLowerCase()) || false;
            const purposeMatch = model.purpose?.toLowerCase().includes(searchQuery.toLowerCase()) || false;
            const idMatch = model.id?.toLowerCase().includes(searchQuery.toLowerCase()) || false;
            const standardsMatch = model.standards?.some((s: string) => s.toLowerCase().includes(searchQuery.toLowerCase())) || false;

            const matchesSearch = nameMatch || purposeMatch || idMatch || standardsMatch;

            const matchesRisk = !riskFilter || model.riskLevel?.toLowerCase() === riskFilter.toLowerCase()
            const matchesStatus = !statusFilter || model.status?.toLowerCase() === statusFilter.toLowerCase()
            const matchesStandards = !standardsFilter || (model.standards && model.standards.some((s: string) => s.toLowerCase() === standardsFilter.toLowerCase()))

            return matchesSearch && matchesRisk && matchesStatus && matchesStandards
        })
    }, [models, searchQuery, riskFilter, statusFilter, standardsFilter])

    return {
        models: filteredModels,
        totalCount: models.length,
        searchQuery,
        setSearchQuery,
        countPerStatus: {
            Production: models.filter(m => m.status === 'Production').length,
            Staging: models.filter(m => m.status === 'Staging').length,
            Development: models.filter(m => m.status === 'Development').length
        },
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
