"use client"

import { useState, useCallback } from "react"
import { FindingCard, SearchStrategy } from "@/types/research"
import { oracleSearch, getMedicalSourceContent } from "@/lib/actions/research/discovery-actions"
import { crystallizeMissionAction } from "@/lib/actions/research/notebook-actions"
import { useFeedback } from "@/lib/hooks/use-feedback"

export function useDiscovery() {
  const [results, setResults] = useState<FindingCard[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [activeStrategy, setActiveStrategy] = useState<SearchStrategy>("helix-weighted")
  const [selectedFinding, setSelectedFinding] = useState<FindingCard | null>(null)
  const [isFetchingDetails, setIsFetchingDetails] = useState(false)
  const [fullContent, setFullContent] = useState<string | null>(null)
  const [lastQuery, setLastQuery] = useState<string>("")
  const feedback = useFeedback()
  const { setError, setLoading, setSuccess } = feedback

  const handleSearch = useCallback(async (query: string, strategyId?: string) => {
    setIsSearching(true)
    const strategy = strategyId as SearchStrategy || activeStrategy
    try {
      setLastQuery(query)
      const response = await oracleSearch({ query, mission_id: strategy })
      if (response.success && response.findings) {
        setResults(response.findings)
        setActiveStrategy(strategy)
        setSuccess(`Scout mission complete. Discovered ${response.findings.length} findings.`)
      }
    } catch {
      setError("Scout mission failed. Could not retrieve evidence.")
    } finally {
      setIsSearching(false)
    }
  }, [activeStrategy, setError, setSuccess])

  const handleCrystallize = useCallback(async (notebookId: string) => {
    if (!lastQuery || results.length === 0) return
    
    const promise = crystallizeMissionAction(notebookId, lastQuery, results)
    
    setLoading('Crystallizing mission into permanent record...')
    
    try {
      await promise
      setSuccess('Mission distilled. Added permanent digest to notebook.')
    } catch {
      setError('Failed to crystallize mission.')
    }
  }, [lastQuery, results, setError, setLoading, setSuccess])

  const toggleSelection = useCallback((id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }, [])

  const selectFinding = useCallback(async (finding: FindingCard) => {
    setSelectedFinding(finding)
    setIsFetchingDetails(true)
    setFullContent(null)
    
    try {
      // Determine type for content fetch
      const type = finding.type === 'publication' ? 'pubmed' : (finding.type === 'clinical_trial' ? 'trial' : 'other')
      const response = await getMedicalSourceContent(finding.id, type)
      if (response.success && response.content) {
        setFullContent(response.content)
      }
    } catch (error) {
      console.error("Failed to fetch full text:", error)
    } finally {
      setIsFetchingDetails(false)
    }
  }, [])

  const closeFindingDetail = useCallback(() => {
    setSelectedFinding(null)
    setFullContent(null)
  }, [])

  return {
    results,
    isSearching,
    selectedIds,
    setSelectedIds,
    activeStrategy,
    setActiveStrategy,
    selectedFinding,
    isFetchingDetails,
    fullContent,
    handleSearch,
    handleCrystallize,
    toggleSelection,
    selectFinding,
    closeFindingDetail
  }
}
