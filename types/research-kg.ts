import { FindingCard } from './research'

export type SemanticRole = 
  | 'baseline'      // Paper A is a baseline for Paper B
  | 'extension'     // Paper B extends Method/Finding in Paper A
  | 'critique'      // Paper B critiques/challenges Finding A
  | 'contrast'      // Paper B contrasts with Paper A
  | 'support'       // Paper B supports/validates Finding A
  | 'prerequisite'  // Finding A is a prerequisite for understanding Paper B
  | 'implementation' // Paper B implements a concept found in Finding A
  | 'contradiction' // Results in B directly contradict results in A

export interface KnowledgeRelationship {
  id: string
  fromId: string
  toId: string
  role: SemanticRole
  contextSnippet?: string // The text context justifying the relationship (C-Context)
  confidence: number
}

export interface ResearchGraph {
  nodes: FindingCard[]
  edges: KnowledgeRelationship[]
  lastExtractionAt: Date
  metadata?: {
    beamWidth?: number
    innovationPoints?: string[]
  }
}
