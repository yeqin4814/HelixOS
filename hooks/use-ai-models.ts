import { useState, useMemo, useEffect } from "react"
import { AIModel } from "@/components/domain/model-card"
import { MOCK_MODELS } from "@/lib/data/mock-models"

export function useAIModels() {
    const [searchQuery, setSearchQuery] = useState("")
    const [riskFilter, setRiskFilter] = useState<string | null>(null)
    const [statusFilter, setStatusFilter] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<Error | null>(null)

    useEffect(() => {
        // Simulate initial fetch
        const timer = setTimeout(() => {
            setIsLoading(false)
        }, 800)
        return () => clearTimeout(timer)
    }, [])

    const filteredModels = useMemo(() => {
        if (isLoading) return []
        return MOCK_MODELS.filter((model) => {
            const matchesSearch = model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                model.purpose.toLowerCase().includes(searchQuery.toLowerCase()) ||
                model.id.toLowerCase().includes(searchQuery.toLowerCase())

            const matchesRisk = !riskFilter || model.riskLevel.toLowerCase() === riskFilter.toLowerCase()
            const matchesStatus = !statusFilter || model.status.toLowerCase() === statusFilter.toLowerCase()

            return matchesSearch && matchesRisk && matchesStatus
        })
    }, [searchQuery, riskFilter, statusFilter, isLoading])

    return {
        models: filteredModels,
        searchQuery,
        setSearchQuery,
        riskFilter,
        setRiskFilter,
        statusFilter,
        setStatusFilter,
        totalCount: MOCK_MODELS.length,
        isLoading,
        error
    }
}
