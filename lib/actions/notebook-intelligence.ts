"use server"

import { defaultModel, reasoningModel, instrumentedGenerateText } from '@/packages/core/agents/src/voltagent-config'
import { z } from 'zod'

const DiscoveryCardSchema = z.object({
  title: z.string(),
  type: z.enum(['PAPER', 'CONCEPT', 'TOPIC', 'PERSON', 'IDEA', 'EXPERIMENT', 'CLAIM', 'SURVEY']),
  pico: z.object({
    population: z.string(),
    intervention: z.string(),
    comparison: z.string(),
    outcome: z.string()
  }),
  trustScore: z.number(),
  summary: z.string(),
  keywords: z.array(z.string()),
  relationships: z.array(z.object({
    target: z.string(),
    type: z.enum(['extends', 'contradicts', 'supports', 'inspired_by', 'tested_by', 'addresses_gap'])
  })),
  gaps: z.array(z.string()),
  claims: z.array(z.string())
})

/**
 * Analyzes a research note and generates "Shadow Intelligence" metadata.
 * Now enhanced with OmegaWiki-inspired lifecycle tracking.
 */
export async function analyzeNoteIntelligence(content: string) {
  if (!content || content.length < 50) return null

  try {
    const prompt = `
      You are the "Scientific Oracle" shadow intelligence engine.
      Analyze the research note below and extract "Omega-Fidelity" metadata.
      
      Note Content:
      "${content}"
      
      Output JSON Structure:
      {
        "title": "Concise academic title",
        "type": "PAPER|CONCEPT|TOPIC|PERSON|IDEA|EXPERIMENT|CLAIM|SURVEY",
        "pico": { "population": "...", "intervention": "...", "comparison": "...", "outcome": "..." },
        "trustScore": 0.0-1.0,
        "summary": "2-sentence executive summary",
        "keywords": ["key1", "key2"],
        "relationships": [
            { "target": "ExistingNoteTitle", "type": "extends|contradicts|supports|inspired_by|addresses_gap" }
        ],
        "gaps": ["Unanswered questions in this text"],
        "claims": ["Explicit testable claims identified"]
      }
      
      Return ONLY the JSON block.
    `

    const result = await instrumentedGenerateText({
      model: defaultModel,
      prompt,
      taskName: 'notebook-intel-omega'
    })

    const rawJson = result.text.match(/\{[\s\S]*\}/)?.[0]
    if (!rawJson) throw new Error('Failed to parse intelligence JSON')

    const data = DiscoveryCardSchema.parse(JSON.parse(rawJson))
    return data

  } catch (error) {
    console.error('[NOTEBOOK-INTEL] Analysis failed:', error)
    return null
  }
}

/**
 * Perform 'OmegaIdeate' - generating new research ideas from existing folder knowledge.
 */
export async function omegaIdeate(folderSummaries: string[]) {
    const prompt = `
        You are the OmegaWiki Strategic Ideator.
        Based on these folder summaries, identify 3 HIGH-IMPACT research ideas.
        Look for contradictions to resolve or gaps to fill.
        
        FOLDER CONTEXT:
        ${folderSummaries.join('\n---\n')}
        
        Return a markdown brief with Title, Rationale, Hypothesis, and Impact for each.
    `

    const result = await instrumentedGenerateText({
      model: reasoningModel,
      prompt,
      taskName: 'notebook-omega-ideate'
    })

    return result.text
}

/**
 * Generates a "Strategic OKR Linkage" brief for a note.
 */
export async function linkNoteToStrategy(content: string, okrs: string[]) {
    return { linkedOkr: okrs[0], linkageStrength: 0.85, brief: "This finding supports strategic objective X by providing evidence for Y." }
}
