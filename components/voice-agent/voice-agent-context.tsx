"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import { useJarvisAPI } from "./use-jarvis-api"
import { useSpeechSynthesis } from "./use-speech-synthesis"
import { detectIntent, getGreetingResponse } from "@/lib/agents/jarvis-intents"
import type { BriefingCard } from "./context-router"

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
    /** Is it currently processing a directive? */
    isDirectiveLoading: boolean
    error: string | null
    /** The dynamic cards returned by JARVIS (LLM) */
    cards: BriefingCard[]
    /** One-line executive summary from JARVIS */
    summary: string | null
    /** Suggested next questions from JARVIS */
    followUps: string[]
    activeAgentId: string | null
    drillData: any | null
    openTheater: (view?: TheaterView, agentId?: string) => void
    closeTheater: () => void
    setView: (view: TheaterView) => void
    drillIntoAgent: (agentId: string | null, data?: any) => void
    /** Trigger LLM to generate/refresh briefing */
    fetchBriefing: () => Promise<void>
    /** Submit a voice/text directive to JARVIS */
    submitDirective: (message: string) => Promise<void>
    /** Explicitly trigger a specific agent (e.g. from a drill) */
    triggerAgentAction: (agentId: string, message: string) => Promise<any>
    /** Audio control */
    isSpeaking: boolean
    isVoiceEnabled: boolean
    toggleVoice: () => void
    stopSpeaking: () => void
    primeAudio: () => void
}

const CDOTheaterContext = createContext<CDOTheaterState | null>(null)

export function CDOTheaterProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false)
    const [view, setView] = useState<TheaterView>("briefing")
    const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
    const [drillData, setDrillData] = useState<any | null>(null)

    const [isVoiceEnabled, setIsVoiceEnabled] = useState(true)

    const {
        isSpeaking,
        speak,
        stop: stopSpeaking,
        prime: primeAudio
    } = useSpeechSynthesis({
        onEnd: () => console.log("[JARVIS] Voice feedback complete")
    })

    const {
        cards,
        summary,
        followUps,
        loading,
        isDirectiveLoading,
        error,
        fetchBriefing,
        submitDirective: submitJarvisDirective,
        triggerAgentAction,
        hasFetched
    } = useJarvisAPI()

    // We removed the automatic speaking of the summary per user request
    // "We don't need long speech or recite the briefly"


    const closeTheater = useCallback(() => {
        setIsOpen(false)
        setActiveAgentId(null)
        setDrillData(null)
    }, [])

    const drillIntoAgent = useCallback((agentId: string | null, data?: any) => {
        setActiveAgentId(agentId)
        setDrillData(data || null)
        setView("agent-drill")
    }, [])

    const openTheater = useCallback((initialView: TheaterView = "briefing", agentId?: string) => {
        primeAudio() // Prime on user gesture
        setView(initialView)
        setActiveAgentId(agentId || null)
        setIsOpen(true)
        // Auto-fetch briefing if opening for the first time
        if (!hasFetched) {
            fetchBriefing()
        }
    }, [hasFetched, fetchBriefing, primeAudio])

    const submitDirective = useCallback(async (message: string) => {
        stopSpeaking() // Stop any current speaking before submitting

        const result = detectIntent(message)

        if (result.intent === "GREETING") {
            if (isVoiceEnabled) {
                speak(getGreetingResponse())
            }
            return
        }

        if (result.intent === "DISMISSAL") {
            if (isVoiceEnabled) {
                speak("Understood. Closing command interface.")
            }
            closeTheater()
            return
        }

        // It's a real command
        if (isVoiceEnabled) {
            speak("Got it, let me put this list together for you")
        }

        const success = await submitJarvisDirective(message, view)
        if (success && view === "voice") {
            setView("briefing")
        }
    }, [view, submitJarvisDirective, stopSpeaking, isVoiceEnabled, speak, closeTheater])

    return (
        <CDOTheaterContext.Provider value={{
            isOpen, view, activeAgentId, drillData, loading, isDirectiveLoading, error, cards, summary, followUps,
            openTheater, closeTheater, setView, drillIntoAgent, fetchBriefing, submitDirective,
            triggerAgentAction,
            isSpeaking, isVoiceEnabled, toggleVoice: () => setIsVoiceEnabled((current) => !current), stopSpeaking,
            primeAudio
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
