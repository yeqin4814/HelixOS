/**
 * JARVIS Intent Detection
 * 
 * Separates the logic of "understanding what the user wants" from the UI context.
 * This allows for more complex intent matching (regex, fuzzy, or lightweight NLP)
 * and makes the system multi-lingual/multi-persona ready.
 */

export type JarvisIntent =
    | "GREETING"
    | "DISMISSAL"
    | "COMMAND"
    | "STATUS_CHECK"
    | "UNKNOWN"

interface IntentResult {
    intent: JarvisIntent
    confidence: number
    payload?: any
}

const GREETING_PATTERNS = [
    /^hi\s+jarvis/i,
    /^hello\s+jarvis/i,
    /^hey\s+jarvis/i,
    /^jarvis$/i,
    /^wake\s+up\s+jarvis/i,
    /^are\s+you\s+there\s+jarvis/i
]

const DISMISSAL_PATTERNS = [
    /^bye\s+jarvis/i,
    /^goodbye\s+jarvis/i,
    /^stop\s+jarvis/i,
    /^cancel/i,
    /^dismiss/i,
    /^close\s+theater/i,
    /^that's\s+all/i
]

/**
 * Basic intent detection using pattern matching.
 * In a full production system, this could be a call to a small local model
 * or a more complex heuristics engine.
 */
export function detectIntent(text: string): IntentResult {
    const message = text.trim().toLowerCase()

    if (!message) return { intent: "UNKNOWN", confidence: 0 }

    // Check Greetings
    if (GREETING_PATTERNS.some(p => p.test(message))) {
        return { intent: "GREETING", confidence: 1 }
    }

    // Check Dismissals
    if (DISMISSAL_PATTERNS.some(p => p.test(message))) {
        return { intent: "DISMISSAL", confidence: 1 }
    }

    // Everything else is treated as a command for the LLM
    return {
        intent: "COMMAND",
        confidence: 0.8,
        payload: { originalMessage: text }
    }
}

/**
 * Get a contextual greeting response.
 */
export function getGreetingResponse(): string {
    const responses = [
        "Hi, there. How can I assist you today?",
        "Ready. What's on your mind?",
        "Systems online. How can I help?",
        "Hello. I'm monitoring the ecosystem. Need a briefing?"
    ]
    return responses[Math.floor(Math.random() * responses.length)]
}
