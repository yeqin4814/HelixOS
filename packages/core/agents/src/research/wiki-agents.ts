// lib/agents/research/wiki-agents.ts
"use server"

import { FindingCard, WikiSection } from "@/types/research"
import { generateText } from "ai"
import { fastModel, powerfulModel } from "@/packages/core/agents/src/voltagent-config"

export type AgentModuleId = 'Pathway_Architect' | 'Trial_Forecaster' | 'Trend_Scouter' | 'Gap_Explorer'

interface AgentPersona {
  role: string
  focus: string
  outputType: string
  tone: string
}

const PERSONAS: Record<AgentModuleId, AgentPersona> = {
  Pathway_Architect: {
    role: "Target Validation & Pathway Architect",
    focus: "Biological mechanisms, downstream signaling, protein-protein interactions, and target-disease causality.",
    outputType: "Pathway Mechanism Section",
    tone: "Molecular biology expert, mechanistic, detailed."
  },
  Trial_Forecaster: {
    role: "Clinical Trial Strategist & Risk Forecaster",
    focus: "Phase 2/3 success probability, secondary endpoints, SAE profiles, and biomarker-driven patient stratification.",
    outputType: "Clinical Strategy Section",
    tone: "Regulatory affairs, data-driven, strategic."
  },
  Trend_Scouter: {
    role: "Commercial Insight & IP Landscaper",
    focus: "Competitive drug pipelines, patent expiration (LOE), first-to-market advantage, and therapeutic saturation.",
    outputType: "Commercial Strategy Section",
    tone: "Business development, strategic, forward-looking."
  },
  Gap_Explorer: {
    role: "Scientific Contradiction & Gap Explorer",
    focus: "Conflicting evidence, methodological flaws in past papers, and unoccupied 'scientific whitespace'.",
    outputType: "Research Gap Section",
    tone: "Critical, analytical, investigative."
  }
}

/**
 * Orchestrates a specialized agent mission to generate a wiki section.
 */
export async function runWikiAgentMission(
  agentId: AgentModuleId,
  sources: { title: string; content: string; type: string }[]
): Promise<WikiSection | null> {
  const persona = PERSONAS[agentId]
  if (!persona) return null

  const prompt = `
    Persona: ${persona.role}
    Focus: ${persona.focus}
    Output Tone: ${persona.tone}

    You are analyzing the following research evidence from a scientist's notebook.
    
    SOURCES:
    ${sources.map((s, i) => `[S${i}] (${s.type}) ${s.title}: ${s.content.substring(0, 1500)}...`).join('\n\n')}

    TASK:
    Based on your specialized persona and the evidence provided, synthesize a "Wiki Section" for the Research Notebook.
    This section must be high-density, professional, and provide novel synthesis beyond simple summary.
    
    CONSTRAINTS:
    - Use Markdown for structure (headers, bolding, lists).
    - Attribute insights to [S0, S1...] where appropriate.
    - Title should be punchy and professional.
    - Maximum 800 words.

    Return your output in the following JSON format:
    {
       "title": "Title of the Section",
       "content": "Full markdown content with synthesis...",
       "agent": "${agentId}",
       "sectionType": "${agentId}"
    }
  `

  try {
    const { text } = await generateText({
      model: powerfulModel, // Synthesis needs more reasoning
      prompt,
      system: "You are an elite life sciences research agent. Always return valid JSON."
    })

    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0])
      return {
        ...result,
        id: crypto.randomUUID(),
        metadata: {
          confidence: 0.92,
          lastUpdated: new Date().toISOString(),
          sourcesCount: sources.length
        }
      }
    }
  } catch (e) {
    console.error(`Agent ${agentId} failed mission`, e)
  }

  return null
}
