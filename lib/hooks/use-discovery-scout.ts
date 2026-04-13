"use client"

import { useState } from "react"
import { FindingCard } from "@/types/research"
import { toast as sonnerToast } from "sonner"
import { oracleSearch } from "@/lib/actions/research/discovery-actions"

/**
 * SOLID Hook: Handles the volatile discovery search state.
 * Responsible for "S"cout missions (Discovery domain).
 */
export function useDiscoveryScout() {
  const [results, setResults] = useState<FindingCard[]>([])
  const [isSearching, setIsSearching] = useState(false)

  const handleSearch = async (
    query: string, 
    mission?: string, 
    filters?: Record<string, unknown>
  ) => {
    try {
      setIsSearching(true)
      // Clear previous results to avoid ghost data
      setResults([])
      
      const result = await oracleSearch({ 
        query,
        mission_id: mission || 'helix-weighted',
        metadata: filters 
      })
      
      if (result.success) {
        const findings = result.findings || [];
        setResults(findings)
        
        if (findings.length === 0) {
          sonnerToast.info("Scout completed: No specific evidence found for this query yet.")
        }
        return findings
      } else {
        throw new Error(result.error)
      }
    } catch (err: any) {
      console.error("[SCOUT] Discovery mission failed:", err)
      sonnerToast.error("Discovery scout mission failed: " + (err.message || "Unknown error"))
      return []
    } finally {
      setIsSearching(false)
    }
  }

  return {
    results,
    setResults,
    isSearching,
    handleSearch
  }
}
