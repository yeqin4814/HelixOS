import { useEffect, useMemo, useState } from "react"

export interface RotatingPromptsState {
  ghostIndex: number
  ghostLength: number
  ghostPhase: "typing" | "holding" | "deleting"
}

/**
 * Reusable hook for animated, rotating prompt suggestions.
 * Cycles through prompts with character-by-character typing animation.
 * 
 * Delays: typing=42ms/char, holding=900ms at end, deleting=18ms/char
 */
export function useRotatingPrompts(prompts: string[]): RotatingPromptsState & {
  visiblePrompt: string
  activePrompt: string
} {
  const [ghostIndex, setGhostIndex] = useState(0)
  const [ghostLength, setGhostLength] = useState(0)
  const [ghostPhase, setGhostPhase] = useState<"typing" | "holding" | "deleting">("typing")

  const activePrompt = prompts[ghostIndex] ?? ""
  const visiblePrompt = activePrompt.slice(0, ghostLength)

  // Reset when prompts change
  useEffect(() => {
    setGhostIndex(0)
    setGhostLength(0)
    setGhostPhase("typing")
  }, [prompts])

  // Animation loop
  useEffect(() => {
    if (prompts.length === 0) return

    const delay = ghostPhase === "typing" ? 42 : ghostPhase === "holding" ? 900 : 18
    const id = window.setTimeout(() => {
      if (ghostPhase === "typing") {
        if (ghostLength < activePrompt.length) {
          setGhostLength((n) => n + 1)
        } else {
          setGhostPhase("holding")
        }
        return
      }
      if (ghostPhase === "holding") {
        setGhostPhase("deleting")
        return
      }
      if (ghostLength > 0) {
        setGhostLength((n) => n - 1)
      } else {
        setGhostIndex((n) => (n + 1) % prompts.length)
        setGhostPhase("typing")
      }
    }, delay)

    return () => window.clearTimeout(id)
  }, [activePrompt, ghostLength, ghostPhase, prompts])

  return {
    ghostIndex,
    ghostLength,
    ghostPhase,
    visiblePrompt,
    activePrompt,
  }
}
