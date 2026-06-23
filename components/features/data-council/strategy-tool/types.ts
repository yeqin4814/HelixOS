/**
 * Shared types for the unified Data Council Strategy tool
 * SENSE → DECIDE → ACTION flow
 */

// Strategy band for UI (separate from domain UnmetNeedBand to avoid collision)
export type StrategyBand = "critical" | "high" | "medium" | "low"

// Core need object (mirrors coverage board output, but uses UI tier formats)
export interface StrategyNeed {
  ta: string
  useCase: string
  tier: "critical" | "high" | "medium" | "low" // Maps from PortfolioTier
  ffpRaw: number // 0-1
  demandScore: number // 0-1
  band: StrategyBand // Maps from domain UnmetNeedBand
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

// Inline workflow rail state machine
export type RailStep = "summary" | "options" | "execution" | "success"

// Success artifact returned after execution (ACTION phase)
export interface SuccessArtifact {
  id: string
  action: "reuse" | "source" | "defer" | "monitor"
  message: string
  timestamp: string
  metadata?: Record<string, unknown>
}

// Rail state for inline workflow in SensePhase right rail
export interface RailState {
  railStep: RailStep
  selectedAction?: DispositionRecommendation & { action: "reuse" | "source" | "defer" | "monitor" }
  isExecutingInline: boolean
  inlineError?: string
  inlineSuccessArtifact?: SuccessArtifact
}

// Context for sharing state across phases
export interface StrategyToolState {
  currentPhase: StrategyPhase
  selectedNeed: StrategyNeed | null
  recommendation: DispositionRecommendation | null
  auditContext: PortfolioAuditResult | null
  decision: { action: string; timestamp: string } | null
  executionArtifact: ExecutionArtifact | null
}
