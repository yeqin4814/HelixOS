import { useMemo } from "react"
import { Domain } from "@/lib/domain/marketplace/domain"

export interface DomainStat {
  [key: string]: number
}

export function useDomainStats(assets: any[]): DomainStat {
  return useMemo(() => {
    return assets.reduce((acc, asset) => {
      const originalDomain = asset.domain || "unassigned"
      const domain = new Domain(originalDomain)
      const key = domain.toString()
      
      acc[key] = (acc[key] || 0) + 1
      return acc
    }, {} as DomainStat)
  }, [assets])
}
