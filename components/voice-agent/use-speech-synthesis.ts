"use client"

import { useState, useCallback, useRef, useEffect } from "react"

/**
 * Custom hook wrapping the Web Speech API (SpeechSynthesis).
 * 
 * Provides a simple function to speak text and status of currently speaking.
 */

interface UseSpeechSynthesisOptions {
    /** Voice name to use (e.g. "Daniel", "Samantha") */
    voiceName?: string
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

export function useSpeechSynthesis({
    voiceName = "Daniel", // Daniel is a common "English (UK)" premium-sounding male voice on macOS
    pitch = 1,
    rate = 1.05, // Slightly faster for a proactive JARVIS feel
    volume = 1,
    onStart,
    onEnd,
    onError
}: UseSpeechSynthesisOptions = {}) {
    const [isSpeaking, setIsSpeaking] = useState(false)
    const [isSupported, setIsSupported] = useState(false)
    const [voicesReady, setVoicesReady] = useState(false)
    const synthRef = useRef<SpeechSynthesis | null>(null)

    useEffect(() => {
        if (typeof window !== "undefined" && window.speechSynthesis) {
            setIsSupported(true)
            synthRef.current = window.speechSynthesis

            // Voices are loaded asynchronously
            const updateVoices = () => {
                const voices = window.speechSynthesis.getVoices()
                if (voices.length > 0) setVoicesReady(true)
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
        if (!synthRef.current || !text) return

        // Wait for voices if not ready
        if (synthRef.current.getVoices().length === 0) {
            console.warn("[JARVIS] Speech Synthesis: Voices not loaded yet. Retrying in 100ms...")
            setTimeout(() => speak(text), 100)
            return
        }

        // Stop any current speaking
        stop()

        const utterance = new SpeechSynthesisUtterance(text)

        // Try to find the requested voice
        const voices = synthRef.current.getVoices()
        const selectedVoice = voices.find(v => v.name.includes(voiceName)) ||
            voices.find(v => v.lang === "en-GB") || // Fallback to UK English
            voices.find(v => v.lang.startsWith("en")) // Fallback to any English

        if (selectedVoice) {
            utterance.voice = selectedVoice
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
            // "interrupted" or "canceled" are expected when we call stop() or speak a new text
            if (event.error === 'interrupted' || event.error === 'canceled') return

            console.error("Speech Synthesis Error:", event)
            setIsSpeaking(false)
            onError?.(event)
        }

        synthRef.current.speak(utterance)
    }, [voiceName, pitch, rate, volume, onStart, onEnd, onError, stop])

    return {
        isSpeaking,
        isSupported,
        voicesReady,
        speak,
        stop,
        prime
    }
}
