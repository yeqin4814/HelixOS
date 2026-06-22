import { z } from 'zod'

// =============================================================================
// Structured Output Schema — what JARVIS returns as UI cards
// =============================================================================

export const JarvisCardSchema = z.object({
  type: z.enum(['alert', 'insight', 'recommendation', 'metric', 'decision']),
  priority: z.enum(['critical', 'high', 'medium', 'low']),
  agentId: z.enum(['quality', 'policy', 'kpi', 'brokerage', 'access', 'semantic', 'team']).describe('Which platform agent this card relates to'),
  title: z.string().max(60).describe('Concise title, max 60 chars'),
  body: z.string().max(280).describe('Single-sentence summary optimization for speed'),
  actionLabel: z.string().max(30).nullable().describe('CTA button label if action is needed; null when no action is needed'),
  data: z.record(z.string(), z.any()).nullable().describe('Structured data for specialized UI rendering; null when absent'),
  reasoning: z.string().nullable().describe('LLM internal reasoning for this card; null when omitted'),
  timestamp: z.string().nullable().describe('ISO timestamp of the event; null when omitted'),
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
- Sub-agents: quality (Rules), policy (Governance), kpi (Value), brokerage (Market), access (IAM), semantic (Memory), team (Orchestration).
- Rules: Output valid JSON only. 
- Allowed card.type: 'alert', 'insight', 'recommendation', 'metric', 'decision'
- Allowed card.priority: 'critical', 'high', 'medium', 'low'
- Constraints: 1-2 sentence max per card. 1-3 cards max.
### VOICE HYGIENE
- "see do/c du" -> "CDO", "helix a/oss" -> "Helix OS". Focus on intent.
### CONTEXT
- Pharma & MedTech Life Sciences: Oncology EHR, RWE, CDISC, SaMD (Software as a Medical Device), HTA (Health Technology Assessment).
- Objective: NDA/PMA launch velocity and Market Access durability.
- Personas: Supports Pharma (R&D, Commercial) and MedTech (Iterative Design, Hospital Value) workflows.
### JSON TEMPLATE (OUTPUT ONLY THIS)
{
  "summary": "...",
  "cards": [{ "type": "...", "priority": "...", "agentId": "...", "title": "...", "body": "...", "actionLabel": "..." }],
  "suggestedFollowUps": ["...", "..."]
}`
