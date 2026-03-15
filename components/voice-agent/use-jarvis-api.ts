import { useState, useCallback, useRef } from "react"
import type { TheaterView } from "./voice-agent-context"
import { MOCK_DAILY_BRIEFING, type BriefingCard } from "./context-router"

export function useJarvisAPI() {
    const [isBriefingLoading, setIsBriefingLoading] = useState(false)
    const [isDirectiveLoading, setIsDirectiveLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [cards, setCards] = useState<BriefingCard[]>(MOCK_DAILY_BRIEFING)
    const [summary, setSummary] = useState<string | null>("System initialized. Fetching latest real-time intelligence...")
    const [followUps, setFollowUps] = useState<string[]>([])

    // We can use a ref to track if we've already done an initial fetch
    const hasFetched = useRef(false)

    const fetchBriefing = useCallback(async () => {
        setIsBriefingLoading(true)
        setError(null)
        hasFetched.current = true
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
            setIsBriefingLoading(false)
        }
    }, [])

    const submitDirective = useCallback(async (message: string, currentView: TheaterView): Promise<boolean> => {
        setIsDirectiveLoading(true)
        setError(null)
        try {
            const res = await fetch('/api/agents/jarvis', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message,
                    context: { currentView }
                })
            })
            const result = await res.json()
            if (result.success) {
                setCards(result.data.cards)
                setSummary(result.data.summary)
                setFollowUps(result.data.suggestedFollowUps)
                return true
            } else {
                setError(result.error || 'Failed to process directive')
                return false
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error')
            return false
        } finally {
            setIsDirectiveLoading(false)
        }
    }, [])

    const triggerAgentAction = useCallback(async (agentId: string, message: string) => {
        setIsDirectiveLoading(true)
        setError(null)
        try {
            const res = await fetch('/api/agents', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ agentId, message })
            })
            const result = await res.json()
            return result
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error')
            return null
        } finally {
            setIsDirectiveLoading(false)
        }
    }, [])

    return {
        cards,
        summary,
        followUps,
        loading: isBriefingLoading || isDirectiveLoading,
        isBriefingLoading,
        isDirectiveLoading,
        error,
        fetchBriefing,
        submitDirective,
        triggerAgentAction,
        hasFetched: hasFetched.current
    }
}
