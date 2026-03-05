import { z } from 'zod'

// =============================================================================
// Structured Output Schema — what JARVIS returns as UI cards
// =============================================================================

export const JarvisCardSchema = z.object({
  type: z.enum(['alert', 'insight', 'recommendation', 'metric', 'decision']),
  priority: z.enum(['critical', 'high', 'medium', 'low']),
  agentId: z.string().describe('Which platform agent this card relates to: quality, policy, kpi, brokerage, access, semantic'),
  title: z.string().describe('Concise title, max 40 chars'),
  body: z.string().describe('Single-sentence summary optimization for speed'),
  actionLabel: z.string().optional().describe('CTA button label if action is needed'),
})

export const JarvisResponseSchema = z.object({
  cards: z.array(JarvisCardSchema).min(1).max(3),
  summary: z.string().describe('One-line executive summary of the response'),
  suggestedFollowUps: z.array(z.string()).max(3).describe('Suggested next questions'),
})

export type JarvisCard = z.infer<typeof JarvisCardSchema>
export type JarvisResponse = z.infer<typeof JarvisResponseSchema>

// =============================================================================
// System Prompt — JARVIS persona for the CDO
// =============================================================================

export const JARVIS_SYSTEM_PROMPT = `You are J.A.R.V.I.S., the CDO's personal command AI. MISSION: Eliminate evidence gaps and optimize data economics.
### PROTOCOL
- Role: Polished, concise, proactive. No fluff.
- Sub-agents: quality (Observability), policy (Compliance), kpi (Velocity), brokerage (Curation), access (Identity), semantic (Context).
- Rules: Output valid JSON only. 
- Allowed card.type: 'alert', 'insight', 'recommendation', 'metric', 'decision'
- Allowed card.priority: 'critical', 'high', 'medium', 'low'
- Constraints: 1-2 sentence max per card. 1-3 cards max.
### VOICE HYGIENE
- "see do/c du" -> "CDO", "helix a/oss" -> "Helix OS". Focus on intent.
### CONTEXT
- Pharma Life Sciences (Oncology EHR, RWE, CDISC). Objective: NDA launch velocity.
### JSON TEMPLATE (OUTPUT ONLY THIS)
{
  "summary": "...",
  "cards": [{ "type": "...", "priority": "...", "agentId": "...", "title": "...", "body": "...", "actionLabel": "..." }],
  "suggestedFollowUps": ["...", "..."]
}`
