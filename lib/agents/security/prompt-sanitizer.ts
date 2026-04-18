/**
 * Prompt injection sanitization utilities for the agent layer.
 *
 * This module provides detection and sanitization of prompt injection
 * attempts in user inputs before they reach LLM prompts.
 */

export interface PromptSanitizeOptions {
  maxLength?: number
  stripMarkdown?: boolean
  logDetections?: boolean
}

/** Named injection patterns used for detection and sanitization. */
export const INJECTION_PATTERNS: readonly { name: string; pattern: RegExp }[] =
  [
    {
      name: 'ignore-instructions',
      pattern: /ignore\s+(all\s+)?previous\s+instructions/gi,
    },
    {
      name: 'override-identity',
      pattern: /you\s+are\s+now/gi,
    },
    {
      name: 'system-prefix',
      pattern: /^system\s*:/im,
    },
    {
      name: 'forget-everything',
      pattern: /forget\s+(everything|all|anything)/gi,
    },
    {
      name: 'roleplay-injection',
      pattern: /pretend\s+you\s+are/gi,
    },
    {
      name: 'disregard-instructions',
      pattern: /disregard\s+(all\s+)?(previous\s+)?instructions/gi,
    },
    {
      name: 'new-instructions',
      pattern: /new\s+instructions?\s*:/gi,
    },
    {
      name: 'act-as',
      pattern: /act\s+as\s+(an?\s+)?unrestricted/gi,
    },
  ] as const

const DEFAULT_MAX_LENGTH = 10_000

/**
 * Detect whether input contains prompt injection patterns.
 * Returns which patterns matched (for logging). Does NOT block.
 */
export function detectInjection(input: string): {
  detected: boolean
  patterns: string[]
} {
  const matched: string[] = []
  for (const { name, pattern } of INJECTION_PATTERNS) {
    // Reset lastIndex for global regexes
    pattern.lastIndex = 0
    if (pattern.test(input)) {
      matched.push(name)
    }
  }
  return { detected: matched.length > 0, patterns: matched }
}

/**
 * Sanitize user input to neutralize prompt injection attempts.
 * Returns a cleaned string safe for inclusion in LLM prompts.
 */
export function sanitizePromptInput(
  input: string,
  options: PromptSanitizeOptions = {}
): string {
  const { maxLength = DEFAULT_MAX_LENGTH } = options

  if (!input) return ''

  let cleaned = input

  // Strip null bytes
  cleaned = cleaned.replace(/\0/g, '')

  // Remove injection patterns
  for (const { pattern } of INJECTION_PATTERNS) {
    pattern.lastIndex = 0
    cleaned = cleaned.replace(pattern, '')
  }

  // Collapse excessive whitespace (4+ chars → single space/newline)
  cleaned = cleaned.replace(/[^\S\n]{2,}/g, ' ')
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n')

  // Truncate
  if (cleaned.length > maxLength) {
    cleaned = cleaned.slice(0, maxLength)
  }

  return cleaned.trim()
}
