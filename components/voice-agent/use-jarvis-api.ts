import { useState, useCallback } from "react"
import type { TheaterView } from "./voice-agent-context"

export function useJarvisAPI() {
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

    const submitDirective = useCallback(async (message: string, currentView: TheaterView): Promise<boolean> => {
        setLoading(true)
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
            setLoading(false)
        }
    }, [])

    return {
        cards,
        summary,
        followUps,
        loading,
        error,
        fetchBriefing,
        submitDirective
    }
}
