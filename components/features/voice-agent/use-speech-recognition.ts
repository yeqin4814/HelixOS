"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import { cleanTranscript, correctTranscription } from "@/lib/voice/transcription-utils"

interface UseSpeechRecognitionOptions {
    /** Language for recognition (BCP-47, e.g. "en-US") */
    lang?: string
    /** Continuous mode — keeps listening after pauses */
    continuous?: boolean
    /** Custom vocabulary map for corrections */
    vocabMap?: Record<string, string>
    /** Called with final transcript on recognition end */
    onResult?: (transcript: string) => void
    /** Called when an error occurs */
    onError?: (error: string) => void
}

interface UseSpeechRecognitionReturn {
    isListening: boolean
    isSupported: boolean
    transcript: string
    interimTranscript: string
    startListening: () => void
    stopListening: () => void
    resetTranscript: () => void
}

export function useSpeechRecognition({
    lang = "en-US",
    continuous = false,
    vocabMap,
    onResult,
    onError
}: UseSpeechRecognitionOptions = {}): UseSpeechRecognitionReturn {
    const [isListening, setIsListening] = useState(false)
    const [transcript, setTranscript] = useState("")
    const [interimTranscript, setInterimTranscript] = useState("")

    const recognitionRef = useRef<any>(null)
    const isActuallyListeningRef = useRef(false)

    const isSupported = typeof window !== "undefined" &&
        ("SpeechRecognition" in window || "webkitSpeechRecognition" in window)

    // Helper to start the actual browser instance
    const initRecognition = useCallback(() => {
        if (!isSupported) return null

        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        const recognition = new SpeechRecognition()

        recognition.lang = lang
        recognition.continuous = continuous
        recognition.interimResults = true

        recognition.onresult = (event: any) => {
            let finalizedHistory = ""
            let interimText = ""

            for (let i = 0; i < event.results.length; i++) {
                const result = event.results[i]
                if (result.isFinal) {
                    finalizedHistory += result[0].transcript
                } else {
                    interimText += result[0].transcript
                }
            }

            const correctedFinal = correctTranscription(finalizedHistory, vocabMap)
            const cleanedFinal = cleanTranscript(correctedFinal)
            setTranscript(cleanedFinal)

            if (interimText) {
                const correctedInterim = correctTranscription(interimText, vocabMap)
                setInterimTranscript(correctedInterim)
            } else {
                setInterimTranscript("")
            }
        }

        recognition.onerror = (event: any) => {
            if (event.error === 'aborted' || event.error === 'no-speech') return
            console.error("Speech Recognition Error:", event.error)
            onError?.(event.error)
        }

        recognition.onend = () => {
            // Auto-restart if we are supposed to be listening (persistent mode)
            if (isActuallyListeningRef.current) {
                try {
                    recognitionRef.current.start()
                } catch (e) {
                    // Already started or busy
                }
            } else {
                setIsListening(false)
                setInterimTranscript("")
                setTranscript(prev => {
                    const final = prev.trim()
                    if (final) onResult?.(final)
                    return prev
                })
            }
        }

        return recognition
    }, [isSupported, lang, continuous, vocabMap, onResult, onError])

    const startListening = useCallback(() => {
        if (!isSupported) {
            onError?.("Speech recognition is not supported in this browser.")
            return
        }

        if (isActuallyListeningRef.current) return

        try {
            const recognition = initRecognition()
            if (!recognition) return

            recognitionRef.current = recognition
            isActuallyListeningRef.current = true
            setIsListening(true)
            recognition.start()
        } catch (err) {
            console.error("Speech recognition start failed:", err)
            setIsListening(false)
            isActuallyListeningRef.current = false
            onError?.("Microphone access denied or unavailable.")
        }
    }, [isSupported, initRecognition, onError])

    const stopListening = useCallback(() => {
        isActuallyListeningRef.current = false
        recognitionRef.current?.stop()
        setIsListening(false)
        setInterimTranscript("")
    }, [])

    const resetTranscript = useCallback(() => {
        setTranscript("")
        setInterimTranscript("")
    }, [])

    useEffect(() => {
        return () => {
            isActuallyListeningRef.current = false
            recognitionRef.current?.abort()
        }
    }, [])

    return {
        isListening,
        isSupported,
        transcript,
        interimTranscript,
        startListening,
        stopListening,
        resetTranscript
    }
}
