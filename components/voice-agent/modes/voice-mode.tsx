"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import { motion } from "framer-motion"
import { Mic, MicOff, Square, CornerDownLeft, Pencil, Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import { useSpeechRecognition } from "../use-speech-recognition"
import { useAudioVisualizer } from "../use-audio-visualizer"
import { WaveformVisualizer } from "../waveform-visualizer"
import { useCDOTheater } from "../voice-agent-context"

/**
 * VoiceMode — Voice input for the CDO to speak commands to the agent swarm.
 *
 * Mic toggle, real-time waveform, live transcript, edit + submit.
 * Scoped to CDO command context (not generic).
 */

const CDO_VOICE_SUGGESTIONS = [
    "What's my biggest risk today?",
    "Show quality trends for critical pipelines.",
    "Which agents have warnings right now?",
    "Give me a quick status on all platform agents."
]

export function VoiceMode({ autoStart = false }: { autoStart?: boolean }) {
    const { submitDirective, loading } = useCDOTheater()
    const [editMode, setEditMode] = useState(false)
    const [editedText, setEditedText] = useState("")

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
        continuous: true
    })

    const { analyserNode, startVisualizer, stopVisualizer } = useAudioVisualizer()

    useEffect(() => {
        if (!editMode && transcript) {
            setEditedText(transcript)
        }
    }, [transcript, editMode])

    const handleSubmit = useCallback(async () => {
        const text = editedText.trim()
        if (!text || loading) return

        await submitDirective(text)

        // Cleanup
        resetTranscript()
        setEditedText("")
        setEditMode(false)
    }, [editedText, loading, submitDirective, resetTranscript])

    const handleToggle = useCallback(async () => {
        if (isListening) {
            stopListening()
            stopVisualizer()
        } else {
            resetTranscript()
            setEditedText("")
            setEditMode(false)
            await startVisualizer()
            startListening()
        }
    }, [isListening, startListening, stopListening, resetTranscript, startVisualizer, stopVisualizer])

    const hasAutoStarted = useRef(false)
    useEffect(() => {
        if (autoStart && !isListening && !loading && !hasAutoStarted.current) {
            hasAutoStarted.current = true
            handleToggle()
        }
    }, [autoStart, isListening, loading, handleToggle])

    if (!isSupported) {
        return (
            <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
                <div className="h-16 w-16 rounded-2xl bg-destructive/10 flex items-center justify-center">
                    <MicOff className="h-8 w-8 text-destructive" />
                </div>
                <h3 className="text-sm font-bold text-foreground">Voice Not Supported</h3>
                <p className="text-xs text-muted-foreground max-w-xs">
                    Your browser doesn&apos;t support speech recognition. Use Chrome, Edge, or Safari.
                </p>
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
                    disabled={loading}
                    className={cn(
                        "relative h-20 w-20 rounded-full flex items-center justify-center transition-all shadow-2xl",
                        isListening
                            ? "bg-teal-500 text-white shadow-teal-500/40 scale-110"
                            : "bg-card border border-border text-foreground hover:border-teal-500/50 hover:shadow-lg",
                        loading && "opacity-50 cursor-not-allowed"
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
                    <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 rounded-2xl bg-card border border-border shadow-sm"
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
                    </motion.div>
                )}

                {(transcript || editedText) && !isListening && (
                    <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-center gap-2"
                    >
                        <button
                            onClick={() => setEditMode(!editMode)}
                            disabled={loading}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all disabled:opacity-50"
                        >
                            <Pencil className="h-3 w-3" />
                            {editMode ? "Done" : "Edit"}
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={!editedText.trim() || loading}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest text-white bg-teal-500 hover:bg-teal-600 shadow-lg shadow-teal-500/20 transition-all disabled:opacity-50 min-w-[120px] justify-center"
                        >
                            {loading ? (
                                <>
                                    <Clock className="h-3.5 w-3.5 animate-spin" />
                                    Routing...
                                </>
                            ) : (
                                <>
                                    <CornerDownLeft className="h-3.5 w-3.5" />
                                    Submit
                                </>
                            )}
                        </button>
                    </motion.div>
                )}
            </div>

            {/* Suggestions */}
            {!transcript && !isListening && !loading && (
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
