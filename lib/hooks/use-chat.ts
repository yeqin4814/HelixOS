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

        // Add user message
        setHistory(prev => [...prev, { role: "user", content: message }])

        // Clear input
        setInput("")

        try {
            const res = await fetch('/api/evidence/orchestrate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: message })
            });
            const data = await res.json();
            
            setHistory(prev => [
                ...prev,
                {
                    role: "assistant",
                    content: data.response || "I encountered an error processing your request."
                }
            ])
        } catch (error) {
            console.error("Chat orchestration failed", error);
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

/**
 * Simulates AI response based on user input.
 * In production, this would call an actual AI service.
 */
function generatePicoResponse(userMessage: string): string {
    // Simple pattern matching for demo purposes
    const lowerMessage = userMessage.toLowerCase()

    if (lowerMessage.includes("compare") || lowerMessage.includes("vs")) {
        return `I'll help you design that study. Let me break this down into PICO elements:

**Population:** Patients matching your criteria
**Intervention:** Primary treatment of interest
**Comparator:** Alternative treatment or control
**Outcome:** Key endpoints to measure

Shall I create a study protocol from this?`
    }

    if (lowerMessage.includes("cohort") || lowerMessage.includes("population")) {
        return `Great! Let's define your study population. Key considerations:

1. **Inclusion criteria** - Who qualifies?
2. **Exclusion criteria** - Who should be excluded?
3. **Index date** - When does follow-up begin?
4. **Washout period** - Prior treatment restrictions?

Tell me more about your target population.`
    }

    return `I understand you want to explore: "${userMessage}"

To help you design an effective RWE study, I need to understand:
1. What's the primary research question?
2. What data sources are available?
3. What's the intended use (regulatory, commercial, HTA)?

Please provide more details so I can guide you through the protocol design.`
}
