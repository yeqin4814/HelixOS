"use client"

import { useState, useCallback, useRef, useEffect } from "react"

/**
 * Custom hook wrapping the Web Speech API (SpeechRecognition).
 *
 * Returns isListening state, transcript, analyser node for waveform viz,
 * and start/stop controls.
 *
 * Falls back gracefully when SpeechRecognition is unavailable (e.g. Firefox).
 */

interface UseSpeechRecognitionOptions {
    /** Language for recognition (BCP-47, e.g. "en-US") */
    lang?: string
    /** Continuous mode — keeps listening after pauses */
    continuous?: boolean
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

        const PHARMA_VOCAB_MAP: Record<string, string> = {
            "see do": "CDO",
            "see deals": "CDO",
            "c du": "CDO",
            "helix a": "Helix OS",
            "helix assay": "Helix OS",
            "helix os": "Helix OS",
            "helix oss": "Helix OS",
            "phi": "PHI",
            "hipaa": "HIPAA",
            "cdisc": "CDISC",
            "sdtm": "SDTM",
            "adam": "ADaM",
            "rwe": "RWE",
            "ehr": "EHR",
            "oncology": "Oncology",
            "miruna": "Miruna",
            "jarvis": "JARVIS",
            "hey jarvis": "JARVIS,",
            "jarvis please": "JARVIS, please",
            "p i i": "PII",
            "data economics": "Data Economics",
            "evidence gap": "Evidence Gap",
        }

        function cleanTranscript(text: string): string {
            // Remove redundant leading wake words if multiple "JARVIS," or "hey JARVIS" appear at start
            return text.replace(/^((hey\s+)?JARVIS[,!\?\s]*)+/i, "JARVIS, ")
        }

        function correctTranscription(text: string): string {
            let corrected = text
            Object.entries(PHARMA_VOCAB_MAP).forEach(([wrong, right]) => {
                const regex = new RegExp(`\\b${wrong}\\b`, "gi")
                corrected = corrected.replace(regex, right)
            })
            return corrected
        }

        recognition.onresult = (event: any) => {
            let finalText = ""
            let interimText = ""

            // resultIndex is the index of the first result that has changed in this event.
            // Iterating from 0 was causing previously final results to be re-appended.
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i]
                if (result.isFinal) {
                    finalText += result[0].transcript
                } else {
                    interimText += result[0].transcript
                }
            }

            if (finalText) {
                const corrected = correctTranscription(finalText)
                setTranscript(prev => {
                    const newTotal = (prev + " " + corrected).trim()
                    return cleanTranscript(newTotal)
                })
                // Clear interim when a chunk is finalized
                setInterimTranscript("")
            } else if (interimText) {
                const corrected = correctTranscription(interimText)
                setInterimTranscript(corrected)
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
                    if (prev.trim()) onResult?.(prev.trim())
                    return prev
                })
            }
        }

        return recognition
    }, [isSupported, lang, continuous, onResult, onError])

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
