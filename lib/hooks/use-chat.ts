"use client"

import { useState, useCallback } from "react"

export interface Message {
    role: "user" | "assistant"
    content: string
}

/**
 * Custom hook for chat functionality with simulated AI responses.
 * Extracted from Evidence Center page for SRP compliance and testability.
 * 
 * @param initialMessages - Initial chat history
 * @returns Chat state and methods
 */
export function useChat(initialMessages: Message[]) {
    const [history, setHistory] = useState<Message[]>(initialMessages)
    const [input, setInput] = useState("")

    const send = useCallback(async (message: string) => {
        if (!message.trim()) return

        setHistory(prev => [...prev, { role: "user", content: message }])
        setInput("")

        try {
            const res = await fetch('/api/evidence/orchestrate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: message })
            })
            const data = await res.json()

            setHistory(prev => [
                ...prev,
                {
                    role: "assistant",
                    content: data.response || "I encountered an error processing your request."
                }
            ])
        } catch (error) {
            console.error("Chat orchestration failed", error)
            setHistory(prev => [
                ...prev,
                {
                    role: "assistant",
                    content: "I'm sorry, I'm having trouble connecting to the orchestration engine right now."
                }
            ])
        }
    }, [])

    return {
        history,
        setHistory,
        input,
        setInput,
        send
    }
}
