"use server"

import { generateText } from 'ai'
import { fastModel, logger } from '../voltagent-config'
import { FindingCard } from '@/types/research'
import { KnowledgeRelationship, SemanticRole } from '@/types/research-kg'

/**
 * KG Extractor Agent (GoAI-inspired)
 * Analyzes pairs of research findings to discover latent semantic relationships.
 */

export async function extractRelationships(
  source: FindingCard, 
  targets: FindingCard[]
): Promise<KnowledgeRelationship[]> {
  if (targets.length === 0) return []

  const relationships: KnowledgeRelationship[] = []

  // To avoid O(n^2) explosions, we can batch or filter targets by shared entities
  // For this first phase, we'll process them in a small loop (max 5 closest)
  const prioritizedTargets = targets
    .filter(t => t.id !== source.id)
    .slice(0, 10) // Limit to top 10 for performance

  // Analyze all pairs in parallel for high-fidelity real-time synthesis
  const analysisPromises = prioritizedTargets.map(target => analyzePair(source, target))
  const results = await Promise.allSettled(analysisPromises)

  results.forEach(result => {
    if (result.status === 'fulfilled' && result.value) {
      relationships.push(result.value)
    }
  })

  return relationships
}

async function analyzePair(a: FindingCard, b: FindingCard): Promise<KnowledgeRelationship | null> {
  const prompt = `
  You are a Scientific Knowledge Graph Agent. Analyze the relationship between two research findings.
  
  Finding A: "${a.title}"
  Content A: ${a.findings.substring(0, 1000)}
  
  Finding B: "${b.title}"
  Content B: ${b.findings.substring(0, 1000)}
  
  Determine if there is a direct semantic relationship from A to B or B to A.
  Possible Roles:
  - baseline: One is used as a baseline/control for the other.
  - extension: One extends the method/theory of the other.
  - critique: One criticizes the assumptions/results of the other.
  - contrast: They offer contrasting approaches to the same problem.
  - support: One validates or supports the findings of the other.
  - prerequisite: One is required knowledge for the other.
  - contradiction: Their results directly contradict each other.

  Return ONLY a JSON object if a strong relationship exists, otherwise return "null".
  JSON format: { "role": "SemanticRole", "context": "short snippet from text justifying this", "direction": "A->B" | "B->A", "confidence": 0.0-1.0 }
  `

  const { text } = await generateText({
    model: fastModel,
    prompt,
    temperature: 0.1, // Low temp for extraction consistency
  })

  if (text.trim() === 'null' || !text.includes('{')) return null

  try {
    const data = JSON.parse(text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1))
    
    return {
      id: `rel_${Math.random().toString(36).substring(2, 9)}`,
      fromId: data.direction === 'A->B' ? a.id : b.id,
      toId: data.direction === 'A->B' ? b.id : a.id,
      role: data.role as SemanticRole,
      contextSnippet: data.context,
      confidence: data.confidence
    }
  } catch (e) {
    return null
  }
}
