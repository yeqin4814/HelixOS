"use client"

import { useState, useCallback, useRef, useEffect } from "react"

/**
 * Custom hook wrapping the Web Speech API (SpeechSynthesis).
 * 
 * Uses a US English female voice for a professional, gentle AI assistant feel.
 * Includes debounce and queue management to prevent stutters and repetition.
 */

interface UseSpeechSynthesisOptions {
    /** Pitch (0 to 2) */
    pitch?: number
    /** Rate (0.1 to 10) */
    rate?: number
    /** Volume (0 to 1) */
    volume?: number
    /** Called when speaking starts */
    onStart?: () => void
    /** Called when speaking ends */
    onEnd?: () => void
    /** Called on error */
    onError?: (error: any) => void
}

/**
 * Preferred US female voices in priority order.
 * These are premium, natural-sounding voices on macOS/iOS/Chrome
 */
const PREFERRED_VOICES = [
    "Ava",                // Modern, high-quality macOS US female
    "Victoria",           // Naturally brighter macOS US female
    "Samantha",           // Classic macOS US female
    "Karen",              // macOS Australian English female (gentle tone)
    "Google US English",  // Chrome built-in US female
    "Microsoft Zira",     // Windows US female
    "Moira",              // macOS Irish English female (gentle tone)
    "Tessa",              // macOS South African English female
]

function findBestVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
    // First, try each preferred voice by name
    for (const name of PREFERRED_VOICES) {
        const match = voices.find(v => v.name.includes(name))
        if (match) return match
    }

    // Fallback: find any US English female-sounding voice
    const usEnglish = voices.filter(v => v.lang === "en-US")
    if (usEnglish.length > 0) {
        // Prefer non-male voices (heuristic: avoid names like "Alex", "Daniel", "Fred", "Tom")
        const maleNames = ["alex", "daniel", "fred", "tom", "ralph", "bruce", "albert"]
        const nonMale = usEnglish.find(v => !maleNames.some(m => v.name.toLowerCase().includes(m)))
        if (nonMale) return nonMale
        return usEnglish[0]
    }

    // Ultimate fallback: any English voice
    return voices.find(v => v.lang.startsWith("en")) || null
}

export function useSpeechSynthesis({
    pitch = 1.15, // Increased for a brighter, more energetic tone
    rate = 1.05,  // Slightly faster for professional "bright" delivery
    volume = 1,
    onStart,
    onEnd,
    onError
}: UseSpeechSynthesisOptions = {}) {
    const [isSpeaking, setIsSpeaking] = useState(false)
    const [isSupported] = useState(() => typeof window !== "undefined" && Boolean(window.speechSynthesis))
    const synthRef = useRef<SpeechSynthesis | null>(null)
    const selectedVoiceRef = useRef<SpeechSynthesisVoice | null>(null)
    const lastSpokenRef = useRef<string>("")
    const lastSpokenTimeRef = useRef<number>(0)

    useEffect(() => {
        if (typeof window !== "undefined" && window.speechSynthesis) {
            synthRef.current = window.speechSynthesis

            const updateVoices = () => {
                const voices = window.speechSynthesis.getVoices()
                if (voices.length > 0) {
                    selectedVoiceRef.current = findBestVoice(voices)
                    if (selectedVoiceRef.current) {
                        console.log(`[JARVIS] Voice selected: ${selectedVoiceRef.current.name} (${selectedVoiceRef.current.lang})`)
                    }
                }
            }

            window.speechSynthesis.onvoiceschanged = updateVoices
            updateVoices()
        }
    }, [])

    const stop = useCallback(() => {
        if (!synthRef.current) return
        synthRef.current.cancel()
        setIsSpeaking(false)
    }, [])

    // Pre-warming the speech engine on user gesture to allow later auto-speech
    const prime = useCallback(() => {
        if (!synthRef.current) return
        const utterance = new SpeechSynthesisUtterance("")
        utterance.volume = 0 // Silent prime
        synthRef.current.speak(utterance)
    }, [])

    const speak = useCallback((text: string) => {
        const trySpeak = (remainingRetries: number) => {
            if (!synthRef.current || !text) return

            // Debounce: prevent speaking the exact same text within 2 seconds
            const now = Date.now()
            if (text === lastSpokenRef.current && now - lastSpokenTimeRef.current < 2000) {
                console.log("[JARVIS] Debounced duplicate speech:", text.substring(0, 40))
                return
            }

            // Wait for voices if not ready yet (max 3 retries)
            const voices = synthRef.current.getVoices()
            if (voices.length === 0) {
                if (remainingRetries <= 0) {
                    console.warn("[JARVIS] Voices not loaded, giving up")
                    return
                }

                console.warn("[JARVIS] Voices not loaded, waiting...")
                setTimeout(() => {
                    trySpeak(remainingRetries - 1)
                }, 300)
                return
            }

            // Stop any current speaking cleanly
            stop()

            // Set isSpeaking immediately to block early mic restart in VoiceMode.
            // Even though the actual utterance starts after 50ms, we are now "in the process" of speaking.
            setIsSpeaking(true)

            // Small delay after stop() to avoid audio glitch/stutter
            setTimeout(() => {
                if (!synthRef.current) {
                    setIsSpeaking(false)
                    return
                }

                const utterance = new SpeechSynthesisUtterance(text)

                // Use cached best voice, or re-find
                if (!selectedVoiceRef.current) {
                    selectedVoiceRef.current = findBestVoice(synthRef.current.getVoices())
                }
                if (selectedVoiceRef.current) {
                    utterance.voice = selectedVoiceRef.current
                }

                utterance.pitch = pitch
                utterance.rate = rate
                utterance.volume = volume

                utterance.onstart = () => {
                    setIsSpeaking(true)
                    onStart?.()
                }

                utterance.onend = () => {
                    setIsSpeaking(false)
                    onEnd?.()
                }

                utterance.onerror = (event) => {
                    // "interrupted" or "canceled" are expected when we call stop()
                    if (event.error === 'interrupted' || event.error === 'canceled') return
                    console.error("[JARVIS] Speech error:", event.error)
                    setIsSpeaking(false)
                    onError?.(event)
                }

                lastSpokenRef.current = text
                lastSpokenTimeRef.current = Date.now()

                synthRef.current.speak(utterance)
            }, 50)
        }

        trySpeak(3)
    }, [pitch, rate, volume, onStart, onEnd, onError, stop])

    return {
        isSpeaking,
        isSupported,
        speak,
        stop,
        prime
    }
}
