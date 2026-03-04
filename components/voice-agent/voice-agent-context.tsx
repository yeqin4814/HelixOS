"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"

/**
 * CDO Theater Context — manages the Modal Theater state
 * for the CDO persona's command experience.
 *
 * The "theater" is a dynamic UI surface that can show:
 * - Daily Briefing (what's important today, LLM-curated)
 * - Agent Drill-Down (dive into a specific platform agent)
 * - Voice interaction (speak commands to orchestrate agents)
 * - On-demand investigations (CDO asks, LLM renders dynamic UI)
 *
 * SRP: Only manages theater UI state.
 * DIP: Components depend on this abstraction.
 */

export type TheaterView =
    | "briefing"         // Daily briefing — cards of what matters today
    | "agent-drill"      // Drill into a specific platform agent
    | "voice"            // Voice input mode
    | "investigation"    // On-demand deep investigation

interface CDOTheaterState {
    isOpen: boolean
    view: TheaterView
    loading: boolean
    error: string | null
    /** The dynamic cards returned by JARVIS (LLM) */
    cards: any[]
    /** One-line executive summary from JARVIS */
    summary: string | null
    /** Suggested next questions from JARVIS */
    followUps: string[]
    activeAgentId: string | null
    openTheater: (view?: TheaterView, agentId?: string) => void
    closeTheater: () => void
    setView: (view: TheaterView) => void
    drillIntoAgent: (agentId: string) => void
    /** Trigger LLM to generate/refresh briefing */
    fetchBriefing: () => Promise<void>
    /** Submit a voice/text directive to JARVIS */
    submitDirective: (message: string) => Promise<void>
}

const CDOTheaterContext = createContext<CDOTheaterState | null>(null)

export function CDOTheaterProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false)
    const [view, setView] = useState<TheaterView>("briefing")
    const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [cards, setCards] = useState<any[]>([])
    const [summary, setSummary] = useState<string | null>(null)
    const [followUps, setFollowUps] = useState<string[]>([])

    const fetchBriefing = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            const res = await fetch('/api/agents/jarvis')
            const result = await res.json()
            if (result.success) {
                setCards(result.data.cards)
                setSummary(result.data.summary)
                setFollowUps(result.data.suggestedFollowUps)
            } else {
                setError(result.error || 'Failed to fetch briefing')
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error')
        } finally {
            setLoading(false)
        }
    }, [])

    const submitDirective = useCallback(async (message: string) => {
        setLoading(true)
        setError(null)
        try {
            const res = await fetch('/api/agents/jarvis', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message,
                    context: { currentView: view }
                })
            })
            const result = await res.json()
            if (result.success) {
                setCards(result.data.cards)
                setSummary(result.data.summary)
                setFollowUps(result.data.suggestedFollowUps)
                // If we were in voice mode, transition to briefing view to see results
                if (view === "voice") {
                    setView("briefing")
                }
            } else {
                setError(result.error || 'Failed to process directive')
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error')
        } finally {
            setLoading(false)
        }
    }, [view])

    const openTheater = useCallback((initialView: TheaterView = "briefing", agentId?: string) => {
        setView(initialView)
        setActiveAgentId(agentId || null)
        setIsOpen(true)
        // Auto-fetch briefing if opening for the first time
        if (cards.length === 0) {
            fetchBriefing()
        }
    }, [cards.length, fetchBriefing])

    const closeTheater = useCallback(() => {
        setIsOpen(false)
        setActiveAgentId(null)
    }, [])

    const drillIntoAgent = useCallback((agentId: string) => {
        setActiveAgentId(agentId)
        setView("agent-drill")
    }, [])

    return (
        <CDOTheaterContext.Provider value={{
            isOpen, view, activeAgentId, loading, error, cards, summary, followUps,
            openTheater, closeTheater, setView, drillIntoAgent, fetchBriefing, submitDirective
        }}>
            {children}
        </CDOTheaterContext.Provider>
    )
}

export function useCDOTheater(): CDOTheaterState {
    const context = useContext(CDOTheaterContext)
    if (!context) {
        throw new Error("useCDOTheater must be used within a CDOTheaterProvider")
    }
    return context
}
