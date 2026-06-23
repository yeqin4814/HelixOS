/**
 * Shared types for the unified Data Council Strategy tool
 * SENSE → DECIDE → ACTION flow
 */

// From coverage board (existing)
export type UnmetNeedBand = "critical" | "high" | "medium" | "low"

// Core need object (mirrors coverage board output)
export interface StrategyNeed {
  ta: string
  useCase: string
  tier: "critical" | "high" | "medium" | "low"
  ffpRaw: number // 0-1
  demandScore: number // 0-1
  band: UnmetNeedBand
  existingAssets?: string[] // asset IDs from portfolio
}

// Recommendation engine output (DECIDE phase)
export interface DispositionRecommendation {
  action: "reuse" | "source" | "defer" | "monitor"
  rationale: string
  confidence: number // 0-1
  relatedAssets?: string[] // for reuse suggestions
  estimatedDaysToSource?: number // for source
}

// Portfolio audit result (DECIDE phase)
export interface PortfolioAuditResult {
  relatedRequests: string[] // request IDs
  interceptRecommendation: "intercept" | "proceed"
  estimatedSavings?: number
  riskFactors: string[]
}

// Execution artifact (ACTION phase, recorded after completion)
export interface ExecutionArtifact {
  id: string
  needKey: string // ta:useCase
  action: "reuse" | "source" | "defer" | "monitor"
  assetId?: string // for reuse
  rfpId?: string // for source
  dueDate?: string // for defer
  createdAt: string
  status: "pending" | "completed"
}

// Phase state union
export type StrategyPhase = "sense" | "decide" | "action"

// Context for sharing state across phases
export interface StrategyToolState {
  currentPhase: StrategyPhase
  selectedNeed: StrategyNeed | null
  recommendation: DispositionRecommendation | null
  auditContext: PortfolioAuditResult | null
  decision: { action: string; timestamp: string } | null
  executionArtifact: ExecutionArtifact | null
}
