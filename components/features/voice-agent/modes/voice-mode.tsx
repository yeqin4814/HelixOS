"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import { motion } from "framer-motion"
import { Mic, MicOff, Square, CornerDownLeft, Pencil, Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import { detectIntent } from "@/packages/core/agents/src/jarvis-intents"
import { useSpeechRecognition } from "../use-speech-recognition"
import { useAudioVisualizer } from "../use-audio-visualizer"
import { WaveformVisualizer } from "../waveform-visualizer"
import { useCDOTheater } from "../voice-agent-context"

/**
 * VoiceMode — Voice input for the CDO to speak commands to the agent swarm.
 *
 * Dialog Flow:
 * 1. User activates mic → listening begins
 * 2. User speaks → transcript appears live
 * 3. After 1.5s of silence → mic stops → text is evaluated
 * 4a. If greeting ("Hi Jarvis") → JARVIS responds briefly → mic auto-restarts
 * 4b. If command → JARVIS acknowledges → LLM processes → cards appear
 *
 * Critical: Mic is ALWAYS stopped before JARVIS speaks to prevent feedback.
 */

const CDO_VOICE_SUGGESTIONS = [
    "What's my biggest risk today?",
    "Show quality trends for critical pipelines.",
    "Which agents have warnings right now?",
    "Give me a quick status on all platform agents."
]

const SILENCE_TIMEOUT_MS = 1500 // 1.5 seconds of silence before auto-submit
const MIN_TEXT_LENGTH = 3       // Minimum chars to trigger auto-submit


export function VoiceMode({ autoStart = false }: { autoStart?: boolean }) {
    const { submitDirective, isDirectiveLoading, isSpeaking } = useCDOTheater()
    const [editMode, setEditMode] = useState(false)
    const [editedText, setEditedText] = useState("")
    const [silenceProgress, setSilenceProgress] = useState(0)
    const [statusMessage, setStatusMessage] = useState<string | null>(null)
    const lastActivityRef = useRef<number>(0)

    // Initialize lastActivityRef on mount
    useEffect(() => {
        lastActivityRef.current = Date.now()
    }, [])
    const pendingRestartRef = useRef(false)

    const handleResult = useCallback((text: string) => {
        setEditedText(text)
    }, [])

    const {
        isListening,
        isSupported,
        transcript,
        interimTranscript,
        startListening,
        stopListening,
        resetTranscript
    } = useSpeechRecognition({
        onResult: handleResult,
        continuous: true,
        onError: (err) => {
            if (err === 'audio-capture') {
                setStatusMessage("🎙️ Microphone access denied. Check browser permissions.")
            } else if (err === 'not-allowed') {
              setStatusMessage("🚫 Permission blocked. Enable microphone to speak.")
            } else {
                setStatusMessage(`⚠️ Voice Error: ${err}`)
            }
        }
    })

    const { analyserNode, startVisualizer, stopVisualizer } = useAudioVisualizer()

    // Automatically stop visualizer if listening stops unexpectedly
    useEffect(() => {
        if (!isListening) {
            stopVisualizer()
        }
    }, [isListening, stopVisualizer])

    // Auto-restart mic after JARVIS finishes speaking (for greeting flow)
    useEffect(() => {
        if (!isSpeaking && pendingRestartRef.current) {
            pendingRestartRef.current = false
            // Small delay to avoid picking up tail-end of speech
            const timer = setTimeout(async () => {
                resetTranscript()
                setEditedText("")
                setStatusMessage(null)
                
                // Use the same sequential start pattern
                startListening()
                setTimeout(async () => {
                    try {
                        await startVisualizer()
                    } catch (e) {
                         console.warn("Visualizer failed in auto-restart", e)
                    }
                }, 500)
            }, 300)
            return () => clearTimeout(timer)
        }
    }, [isSpeaking, resetTranscript, startVisualizer, startListening])

    /**
     * Core submission handler.
     * ALWAYS stops the mic first, then processes.
     */
    const handleSubmit = useCallback(async (textOverride?: string) => {
        const text = textOverride || editedText.trim()
        if (!text || isDirectiveLoading) return

        // 1. STOP the mic first — critical to prevent feedback
        stopListening()
        stopVisualizer()
        setSilenceProgress(0)

        // 2. Intent Detection
        const result = detectIntent(text)

        if (result.intent === "GREETING") {
            setStatusMessage("Greeting recognized")
            await submitDirective(text)

            const timeout = setTimeout(() => {
                pendingRestartRef.current = true
            }, 500)

            resetTranscript()
            setEditedText("")
            setEditMode(false)
            return () => clearTimeout(timeout)
        }

        // 3. It's a command — submit and let context handle the response
        setStatusMessage("Processing command...")
        await submitDirective(text)

        // Cleanup
        resetTranscript()
        setEditedText("")
        setEditMode(false)
    }, [editedText, isDirectiveLoading, submitDirective, resetTranscript, stopListening, stopVisualizer])

    const handleToggle = useCallback(async () => {
        if (isListening) {
            stopListening()
            stopVisualizer()
            setSilenceProgress(0)
        } else {
            resetTranscript()
            setEditedText("")
            setEditMode(false)
            setSilenceProgress(0)
            setStatusMessage(null)
            
            // Start recognition FIRST
            startListening()
            
            // Delay visualizer slightly to avoid hardware lock/conflict
            setTimeout(async () => {
                try {
                    await startVisualizer()
                } catch (e) {
                    console.warn("Visualizer failed to start, proceed with voice only", e)
                }
            }, 500)
        }
    }, [isListening, startListening, stopListening, resetTranscript, startVisualizer, stopVisualizer])

    // Update last activity whenever speech input changes
    useEffect(() => {
        lastActivityRef.current = Date.now()
    }, [transcript, interimTranscript, editedText])

    // Silence detection for auto-submission (only while mic is ON)
    useEffect(() => {
        const currentText = (editedText || transcript || interimTranscript).trim()
        const shouldTrackSilence =
            isListening &&
            !editMode &&
            !isDirectiveLoading &&
            !isSpeaking &&
            currentText.length >= MIN_TEXT_LENGTH

        if (!shouldTrackSilence) {
            return
        }

        const checkInterval = setInterval(() => {
            const now = Date.now()
            const elapsed = now - lastActivityRef.current
            const progress = Math.min((elapsed / SILENCE_TIMEOUT_MS) * 100, 100)

            setSilenceProgress(progress)

            if (elapsed >= SILENCE_TIMEOUT_MS) {
                clearInterval(checkInterval)
                handleSubmit(currentText)
            }
        }, 50)

        return () => {
            clearInterval(checkInterval)
            setSilenceProgress(0)
        }
    }, [isListening, editMode, isDirectiveLoading, isSpeaking, transcript, interimTranscript, editedText, handleSubmit])

    // Auto-start mic on mount if requested
    const hasAutoStarted = useRef(false)
    useEffect(() => {
        if (autoStart && !isListening && !isDirectiveLoading && !hasAutoStarted.current) {
            const timer = setTimeout(() => {
                hasAutoStarted.current = true
                void handleToggle()
            }, 0)
            return () => clearTimeout(timer)
        }
    }, [autoStart, isListening, isDirectiveLoading, handleToggle])

    // Clear status message after a delay
    useEffect(() => {
        if (statusMessage) {
            const timer = setTimeout(() => setStatusMessage(null), 4000)
            return () => clearTimeout(timer)
        }
    }, [statusMessage])

    if (!isSupported) {
        return (
            <div className="flex flex-col items-center justify-center py-12 gap-8 text-center pointer-events-auto w-full">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-16 w-16 rounded-2xl bg-destructive/10 flex items-center justify-center">
                        <MicOff className="h-8 w-8 text-destructive" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-foreground">Voice Not Supported</h3>
                        <p className="text-xs text-muted-foreground max-w-xs mt-1">
                            Your browser doesn&apos;t support speech recognition. Use Chrome, Edge, or Safari.
                        </p>
                    </div>
                </div>

                {/* Suggestions for fallback */}
                {!isDirectiveLoading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.1 }}
                        className="flex flex-col gap-3 w-full max-w-lg items-center"
                    >
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1 px-1">
                            Try saying...
                        </p>
                        <div className="flex flex-wrap gap-2 justify-center">
                            {CDO_VOICE_SUGGESTIONS.map((suggestion, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => submitDirective(suggestion)}
                                    className="px-4 py-2 rounded-full border border-border bg-card text-sm text-muted-foreground hover:text-foreground hover:border-teal-500/30 hover:bg-teal-500/5 transition-all shadow-sm hover:shadow active:scale-95 text-left"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </div>
        )
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col items-center gap-6 py-4 w-full max-w-md"
        >
            {/* Waveform */}
            <div className="relative flex items-center justify-center w-full max-w-xs h-16">
                <WaveformVisualizer
                    analyserNode={analyserNode}
                    isActive={isListening}
                    color="teal"
                    width={300}
                    height={60}
                />
            </div>

            {/* Status message (JARVIS response feedback) */}
            {(isSpeaking || statusMessage) && (
                <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="px-4 py-2 rounded-xl bg-teal-500/10 border border-teal-500/20 text-xs font-bold text-teal-600 dark:text-teal-400 text-center"
                >
                    {isSpeaking ? "🔊 JARVIS is speaking..." : statusMessage}
                </motion.div>
            )}

            {/* Mic Button */}
            <div className="relative">
                {isListening && (
                    <motion.div
                        className="absolute inset-0 rounded-full border-2 border-teal-500/50"
                        animate={{ scale: [1, 1.6, 1], opacity: [0.6, 0, 0.6] }}
                        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    />
                )}
                <button
                    onClick={handleToggle}
                    disabled={isDirectiveLoading || isSpeaking}
                    className={cn(
                        "relative h-20 w-20 rounded-full flex items-center justify-center transition-all shadow-2xl",
                        isListening
                            ? "bg-teal-500 text-white shadow-teal-500/40 scale-110"
                            : "bg-card border border-border text-foreground hover:border-teal-500/50 hover:shadow-lg",
                        (isDirectiveLoading || isSpeaking) && "opacity-50 cursor-not-allowed"
                    )}
                    aria-label={isListening ? "Stop listening" : "Start listening"}
                >
                    {isListening ? (
                        <Square className="h-7 w-7 fill-white" />
                    ) : (
                        <Mic className="h-8 w-8" />
                    )}
                </button>
            </div>

            {/* Transcript */}
            <div className="w-full min-h-[80px] flex flex-col gap-3">
                {(transcript || interimTranscript || editedText) && (
                    <div className="relative">
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-4 rounded-2xl bg-card border border-border shadow-sm overflow-hidden"
                        >
                            {editMode ? (
                                <textarea
                                    value={editedText}
                                    onChange={(e) => setEditedText(e.target.value)}
                                    className="w-full bg-transparent text-sm text-foreground resize-none focus:outline-none min-h-[60px] font-medium"
                                    autoFocus
                                />
                            ) : (
                                <p className="text-sm text-foreground leading-relaxed font-medium">
                                    {editedText || transcript}
                                    {interimTranscript && (
                                        <span className="text-muted-foreground/60 italic"> {interimTranscript}</span>
                                    )}
                                </p>
                            )}

                            {/* Auto-submit progress bar */}
                            {isListening && silenceProgress > 0 && (
                                <div className="absolute bottom-0 left-0 h-1 bg-teal-500/30 transition-all duration-75" style={{ width: `${silenceProgress}%` }} />
                            )}
                        </motion.div>

                        {isListening && silenceProgress > 20 && (
                            <motion.span
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="absolute -top-6 right-2 text-[8px] font-black uppercase tracking-widest text-teal-500/60 animate-pulse"
                            >
                                Submitting shortly...
                            </motion.span>
                        )}
                    </div>
                )}

                {(transcript || editedText) && !isListening && !isSpeaking && (
                    <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center gap-3"
                    >
                        <div className="flex items-center justify-center gap-2">
                            <button
                                onClick={() => {
                                    if (!editMode && !editedText.trim()) {
                                        setEditedText(transcript)
                                    }
                                    setEditMode(!editMode)
                                }}
                                disabled={isDirectiveLoading}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all disabled:opacity-50"
                            >
                                <Pencil className="h-3 w-3" />
                                {editMode ? "Done" : "Edit"}
                            </button>
                            <button
                                onClick={() => handleSubmit()}
                                disabled={!editedText.trim() || isDirectiveLoading}
                                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest text-white bg-teal-500 hover:bg-teal-600 shadow-lg shadow-teal-500/20 transition-all disabled:opacity-50 min-w-[120px] justify-center"
                            >
                                {isDirectiveLoading ? (
                                    <>
                                        <Clock className="h-3.5 w-3.5 animate-spin" />
                                        Inference...
                                    </>
                                ) : (
                                    <>
                                        <CornerDownLeft className="h-3.5 w-3.5" />
                                        Submit
                                    </>
                                )}
                            </button>
                        </div>

                        {isDirectiveLoading && (
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 8 }}
                                className="text-[10px] text-muted-foreground/60 italic text-center animate-pulse"
                            >
                                JARVIS is synthesizing response via 9B model...
                            </motion.p>
                        )}
                    </motion.div>
                )}
            </div>

            {/* Suggestions */}
            {!transcript && !isDirectiveLoading && !isSpeaking && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="flex flex-col gap-3 w-full"
                >
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40 text-center">
                        Try saying
                    </span>
                    <div className="flex flex-wrap justify-center gap-2">
                        {CDO_VOICE_SUGGESTIONS.map((s, i) => (
                            <motion.button
                                key={i}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.5 + i * 0.1 }}
                                onClick={() => {
                                    setEditedText(s)
                                    submitDirective(s)
                                }}
                                className="px-3 py-1.5 rounded-xl bg-muted/30 border border-border text-[11px] font-bold text-muted-foreground hover:bg-teal-500/5 hover:border-teal-500/30 hover:text-foreground transition-all text-left max-w-[220px]"
                            >
                                &ldquo;{s}&rdquo;
                            </motion.button>
                        ))}
                    </div>
                </motion.div>
            )}
        </motion.div>
    )
}
