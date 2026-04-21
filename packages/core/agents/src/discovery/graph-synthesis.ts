"use server"

import { FindingCard } from "@/types/research"
import { KnowledgeRelationship, ResearchGraph } from "@/types/research-kg"
import { generateText } from "ai"
import { fastModel } from "@/packages/core/agents/src/voltagent-config"

export interface GapInsight {
  type: 'contradiction' | 'missing_link' | 'critique_cluster' | 'opportunity'
  title: string
  description: string
  evidenceIds: string[]
  confidence: number
}

/**
 * Performs graph-aware synthesis by identifying structural anomalies 
 * and semantic friction points (e.g. contradictions, extensions).
 */
export async function analyzeResearchGaps(
  nodes: FindingCard[],
  edges: KnowledgeRelationship[]
): Promise<GapInsight[]> {
  if (nodes.length < 2) return []

  // 1. Identify "Structural Gaps" locally
  const contradictions = edges.filter(e => e.role === 'contradiction')
  const critiques = edges.filter(e => e.role === 'critique')
  
  // Find "Dead Ends": nodes that are extensions or baselines but have no further links
  const nodeEdgeCounts = nodes.map(n => ({
    id: n.id,
    title: n.title,
    out: edges.filter(e => e.fromId === n.id).length,
    in: edges.filter(e => e.toId === n.id).length
  }))

  const isolatedNodes = nodeEdgeCounts.filter(n => n.in === 0 && n.out === 0)

  // 2. Use LLM to interpret these structural gaps into Research Opportunities
  const prompt = `
    You are a Research Synthesis Agent. You are analyzing a Knowledge Graph of research findings.
    
    FINDINGS:
    ${nodes.map(n => `- [${n.id}] ${n.title}: ${n.findings.substring(0, 200)}...`).join('\n')}
    
    SEMANTIC RELATIONSHIPS (EDGES):
    ${edges.map(e => `- [${e.fromId}] --(${e.role})--> [${e.toId}]`).join('\n')}
    
    STRUCTURAL ANOMALIES:
    - Contradictions: ${contradictions.length}
    - Critiques: ${critiques.length}
    - Isolated Findings: ${isolatedNodes.length}

    TASK: Identify the TOP 3 "Research Gaps" or "Synthesis Opportunities".
    Specifically look for:
    1. Unresolved contradictions between papers.
    2. Clusters of critiques that suggest a paradigm shift is needed.
    3. Extensions that have reached a dead-end (no further work linked).
    4. Emerging consensus that connects isolated findings.

    Return your response as a JSON array of GapInsight objects:
    interface GapInsight {
      type: 'contradiction' | 'missing_link' | 'critique_cluster' | 'opportunity'
      title: string
      description: string
      evidenceIds: string[]
      confidence: number
    }
  `

  try {
    const { text } = await generateText({
      model: fastModel,
      prompt,
      system: "You are a scientific synthesis expert. Always return valid JSON."
    })

    const jsonMatch = text.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
  } catch (e) {
    console.error("Graph synthesis failed", e)
  }

  return []
}
