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
    analyserNode: AnalyserNode | null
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
    const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(null)

    const recognitionRef = useRef<SpeechRecognition | null>(null)
    const audioContextRef = useRef<AudioContext | null>(null)
    const streamRef = useRef<MediaStream | null>(null)

    const isSupported = typeof window !== "undefined" &&
        ("SpeechRecognition" in window || "webkitSpeechRecognition" in window)

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            recognitionRef.current?.abort()
            streamRef.current?.getTracks().forEach(t => t.stop())
            audioContextRef.current?.close()
        }
    }, [])

    const startListening = useCallback(async () => {
        if (!isSupported) {
            onError?.("Speech recognition is not supported in this browser.")
            return
        }

        try {
            // Setup microphone for waveform visualization
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            streamRef.current = stream

            const audioCtx = new AudioContext()
            audioContextRef.current = audioCtx
            const source = audioCtx.createMediaStreamSource(stream)
            const analyser = audioCtx.createAnalyser()
            analyser.fftSize = 256
            analyser.smoothingTimeConstant = 0.8
            source.connect(analyser)
            setAnalyserNode(analyser)

            // Setup SpeechRecognition
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
            const recognition = new SpeechRecognition()
            recognition.lang = lang
            recognition.continuous = continuous
            recognition.interimResults = true

            recognition.onresult = (event: SpeechRecognitionEvent) => {
                let finalText = ""
                let interimText = ""

                for (let i = 0; i < event.results.length; i++) {
                    const result = event.results[i]
                    if (result.isFinal) {
                        finalText += result[0].transcript
                    } else {
                        interimText += result[0].transcript
                    }
                }

                if (finalText) {
                    setTranscript(prev => prev + finalText)
                    setInterimTranscript("")
                } else {
                    setInterimTranscript(interimText)
                }
            }

            recognition.onend = () => {
                setIsListening(false)
                setInterimTranscript("")
                // Cleanup audio
                stream.getTracks().forEach(t => t.stop())
                audioCtx.close()
                setAnalyserNode(null)

                // Emit final transcript
                setTranscript(prev => {
                    if (prev) onResult?.(prev)
                    return prev
                })
            }

            recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
                // "no-speech" is not really an error — user just didn't say anything
                if (event.error !== "no-speech") {
                    onError?.(event.error)
                }
                setIsListening(false)
            }

            recognitionRef.current = recognition
            recognition.start()
            setIsListening(true)
        } catch (err) {
            onError?.("Microphone access denied or unavailable.")
        }
    }, [isSupported, lang, continuous, onResult, onError])

    const stopListening = useCallback(() => {
        recognitionRef.current?.stop()
        setIsListening(false)
    }, [])

    const resetTranscript = useCallback(() => {
        setTranscript("")
        setInterimTranscript("")
    }, [])

    return {
        isListening,
        isSupported,
        transcript,
        interimTranscript,
        startListening,
        stopListening,
        resetTranscript,
        analyserNode
    }
}
